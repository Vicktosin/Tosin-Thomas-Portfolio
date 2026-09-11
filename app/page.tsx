import React from "react";
import Hero from "@/components/Hero";
import WhatIDo from "@/components/WhatIDo";
import ProjectsArchive from "@/components/ProjectsArchive";
import Contact from "@/components/Contact";

export default function Home() {
  return (
    <div>
      <Hero />
      <WhatIDo />
      <ProjectsArchive />
      <Contact />
    </div>
  );
}
