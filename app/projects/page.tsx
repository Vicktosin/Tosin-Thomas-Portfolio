import type { Metadata } from "next";
import ProjectsArchive from "@/components/ProjectsArchive";

export const metadata: Metadata = {
  title: "Projects - Tosin Thomas",
  description:
    "WordPress plugins and themes, full-stack products and front-end builds by Tosin Thomas.",
};

export default async function ProjectsPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const { type } = await searchParams;

  const initialType = typeof type === "string" ? type : "";

  // The key resets the filter when someone navigates here with a different ?type=.
  return <ProjectsArchive key={initialType} initialType={initialType} />;
}
