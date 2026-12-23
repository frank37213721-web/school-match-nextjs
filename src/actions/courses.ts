"use server";

import { revalidatePath } from "next/cache";
import { and, eq, inArray } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { courses, courseTimeSlots, matches, schools } from "@/db/schema";
import { getCourseById, getCoursesForSchool } from "@/db/queries/courses";
import { countActiveMatchesForCourse } from "@/db/queries/matches";
import { requireCourseHost, requireUser } from "@/lib/auth";
import { deleteCoursePlanPdf, uploadCoursePlanPdf } from "@/lib/blob";

export type ActionResult = { ok: true } | { ok: false; error: string };

const timeSlotSchema = z
  .object({
    dayOfWeek: z.enum(["週一", "週二", "週三", "週四", "週五", "週六"]),
    startHour: z.coerce.number().int().min(0).max(23),
    endHour: z.coerce.number().int().min(0).max(23),
  })
  .refine((slot) => slot.endHour > slot.startHour, { message: "結束時間必須晚於開始時間。" });

const courseFieldsSchema = z.object({
  title: z.string().min(1, "請輸入課程名稱"),
  courseType: z.enum(["部定必修", "加深加廣選修", "校訂必修", "多元選修", "彈性課程"]),
  academicYear: z.string().min(1),
  semester: z.enum(["第一學期", "第二學期", "全學年"]),
  credits: z.coerce.number().int().min(0).max(4).optional(),
  timeSlots: z.array(timeSlotSchema).min(1, "請至少新增一個上課時段"),
  syllabus: z.string().optional(),
  maxStudents: z.coerce.number().int().min(0).default(20),
  maxSchools: z.coerce.number().int().min(0).default(2),
  spsMin: z.coerce.number().int().min(0).max(30).optional(),
  spsMax: z.coerce.number().int().min(0).max(30).optional(),
  req1: z.string().optional(),
  req2: z.string().optional(),
  req3: z.string().optional(),
  partnerNotes: z.array(z.string()),
  closedToMatching: z.boolean(),
  applicationDeadline: z.string().nullable(),
});

function readCourseFields(formData: FormData) {
  const raw = Object.fromEntries(formData.entries());
  const isFlexible = raw.courseType === "彈性課程";
  const maxSchools = Number(raw.maxSchools) || 0;
  const partnerNotes = formData
    .getAll("partnerNotes")
    .map((v) => String(v).trim())
    .slice(0, maxSchools);
  while (partnerNotes.length < maxSchools) partnerNotes.push("");

  let timeSlots: unknown = [];
  try {
    timeSlots = JSON.parse(String(raw.timeSlots ?? "[]"));
  } catch {
    timeSlots = [];
  }

  return courseFieldsSchema.safeParse({
    ...raw,
    credits: isFlexible ? 0 : raw.credits || undefined,
    timeSlots,
    spsMin: raw.spsMin || undefined,
    spsMax: raw.spsMax || undefined,
    partnerNotes,
    closedToMatching: raw.closedToMatching === "true",
    applicationDeadline: raw.applicationDeadline ? String(raw.applicationDeadline) : null,
  });
}

function validateClosedToMatching(data: { closedToMatching: boolean; partnerNotes: string[] }) {
  if (data.closedToMatching && data.partnerNotes.every((n) => !n.trim())) {
    return "勾選「不想再增加合作學校」時，請至少填寫一間已找到的合作學校。";
  }
  return null;
}

type SlotLike = { dayOfWeek: string; startHour: number; endHour: number };

function slotSetKey(slots: SlotLike[]) {
  return slots
    .map((s) => `${s.dayOfWeek}-${s.startHour}-${s.endHour}`)
    .sort()
    .join(",");
}

async function findDuplicateCourse(
  hostSchoolId: string,
  title: string,
  timeSlots: SlotLike[],
  excludeCourseId?: number
) {
  const existing = await getCoursesForSchool(hostSchoolId);
  const key = slotSetKey(timeSlots);
  return existing.some(
    (c) => c.id !== excludeCourseId && c.title === title && slotSetKey(c.timeSlots) === key
  );
}

export async function createCourse(formData: FormData): Promise<ActionResult> {
  const school = await requireUser();
  const parsed = readCourseFields(formData);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "輸入資料有誤。" };
  }
  const closedToMatchingError = validateClosedToMatching(parsed.data);
  if (closedToMatchingError) {
    return { ok: false, error: closedToMatchingError };
  }

  if (await findDuplicateCourse(school.id, parsed.data.title, parsed.data.timeSlots)) {
    return { ok: false, error: "已有名稱與上課時段完全相同的課程，請確認是否重複新增。" };
  }

  let planPdfUrl: string | null = null;
  const file = formData.get("planPdf");
  if (file instanceof File && file.size > 0) {
    const result = await uploadCoursePlanPdf(file, school.id);
    if ("error" in result) return { ok: false, error: result.error };
    planPdfUrl = result.url;
  }

  const { timeSlots, ...courseFields } = parsed.data;

  // neon-http has no transaction support — insert sequentially instead.
  const [inserted] = await db
    .insert(courses)
    .values({
      hostSchoolId: school.id,
      ...courseFields,
      planPdfUrl,
    })
    .returning({ id: courses.id });
  await db.insert(courseTimeSlots).values(timeSlots.map((slot) => ({ courseId: inserted.id, ...slot })));

  revalidatePath("/lobby");
  revalidatePath("/dashboard/courses");
  revalidatePath("/dashboard/courses/manage");
  return { ok: true };
}

export async function updateCourse(courseId: number, formData: FormData): Promise<ActionResult> {
  await requireCourseHost(courseId);
  const existing = await getCourseById(courseId);
  if (!existing) return { ok: false, error: "找不到此課程。" };

  const parsed = readCourseFields(formData);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "輸入資料有誤。" };
  }
  const closedToMatchingError = validateClosedToMatching(parsed.data);
  if (closedToMatchingError) {
    return { ok: false, error: closedToMatchingError };
  }

  if (
    await findDuplicateCourse(existing.hostSchoolId, parsed.data.title, parsed.data.timeSlots, courseId)
  ) {
    return { ok: false, error: "已有名稱與上課時段完全相同的課程，請確認是否重複新增。" };
  }

  let planPdfUrl = existing.planPdfUrl;
  const file = formData.get("planPdf");
  if (file instanceof File && file.size > 0) {
    const result = await uploadCoursePlanPdf(file, existing.hostSchoolId);
    if ("error" in result) return { ok: false, error: result.error };
    if (existing.planPdfUrl) await deleteCoursePlanPdf(existing.planPdfUrl);
    planPdfUrl = result.url;
  }

  const { timeSlots, ...courseFields } = parsed.data;

  // neon-http has no transaction support — run sequentially instead.
  await db
    .update(courses)
    .set({ ...courseFields, planPdfUrl, updatedAt: new Date() })
    .where(eq(courses.id, courseId));
  await db.delete(courseTimeSlots).where(eq(courseTimeSlots.courseId, courseId));
  await db.insert(courseTimeSlots).values(timeSlots.map((slot) => ({ courseId, ...slot })));

  revalidatePath("/lobby");
  revalidatePath("/dashboard/courses");
  revalidatePath("/dashboard/courses/manage");
  return { ok: true };
}

export type DeleteCourseResult =
  | { ok: true }
  | { ok: false; error: string; blockingSchools?: string[] };

export async function deleteCourse(courseId: number): Promise<DeleteCourseResult> {
  await requireCourseHost(courseId);
  const existing = await getCourseById(courseId);
  if (!existing) return { ok: false, error: "找不到此課程。" };

  const activeCount = await countActiveMatchesForCourse(courseId);
  if (activeCount > 0) {
    const blockers = await db
      .select({ name: schools.name, status: matches.status })
      .from(matches)
      .innerJoin(schools, eq(matches.partnerSchoolId, schools.id))
      .where(and(eq(matches.courseId, courseId), inArray(matches.status, ["pending", "approved"])));

    return {
      ok: false,
      error: `🚫 無法刪除「${existing.title}」\n\n以下學校已送出合作申請，請先在「配對情形」頁面處理後再刪除：`,
      blockingSchools: blockers.map((b) => `${b.name}（${b.status === "approved" ? "已核准" : "審核中"}）`),
    };
  }

  if (existing.planPdfUrl) await deleteCoursePlanPdf(existing.planPdfUrl);
  await db.delete(courses).where(eq(courses.id, courseId));

  revalidatePath("/lobby");
  revalidatePath("/dashboard/courses");
  revalidatePath("/dashboard/courses/manage");
  return { ok: true };
}
