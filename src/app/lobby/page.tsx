import type { Metadata } from "next";
import { getLobbyCourses } from "@/db/queries/courses";
import { getCurrentSchool } from "@/lib/auth";
import { getApplicationTerm } from "@/lib/term";
import { TopBar } from "@/components/nav/TopBar";
import { LobbyView } from "../LobbyView";

export const metadata: Metadata = { title: "課程大廳｜跨校課程匯流平台" };

export default async function LobbyPage() {
  const [courses, school] = await Promise.all([getLobbyCourses(), getCurrentSchool()]);

  return (
    <>
      <TopBar active="lobby" />
      <LobbyView
        courses={courses}
        applicationTerm={getApplicationTerm()}
        currentSchoolId={school?.id ?? null}
        isLoggedIn={!!school}
      />
    </>
  );
}
