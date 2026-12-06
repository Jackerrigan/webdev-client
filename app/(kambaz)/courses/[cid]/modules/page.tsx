"use client";
import { useAccountContext } from "@/app/(kambaz)/account/AccountContext";
import * as client from "../../client";

import { useParams } from "next/navigation";
import { useEffect } from "react";
import { CourseModule, useModulesStore } from "../../../store/modulesStore";
import Lesson from "./Lesson";
import Module from "./Module";
import ModulesControls from "./ModulesControls";

export default function Modules() {
  const { cid } = useParams();
  const isFaculty = useAccountContext().currentUser?.role === "FACULTY";
  const setModules = useModulesStore((state) => state.setModules);
  const deleteModule = useModulesStore((state) => state.deleteModule);
  const { modules: allModules, editModule } = useModulesStore();
  const modules = allModules.filter((module) => module.course === String(cid));
  const updateModule = useModulesStore((state) => state.updateModule);
  const onUpdateModule = async (module: CourseModule) => {
    const saved = await client.updateModule(module);
    updateModule(saved);
  };
  const onRemoveModule = async (moduleId: string) => {
    await client.deleteModule(moduleId);
    deleteModule(moduleId);
  };
  useEffect(() => {
    const load = async () => {
      setModules(await client.findModulesForCourse(String(cid)));
    };
    load();
  }, [cid, setModules]);

  return (
    <div>
      {isFaculty && <ModulesControls />}
      <ul id="wd-modules" className="m-0 list-none p-0">
        {modules.map((module) => (
          <Module
            key={module._id}
            module={module}
            deleteModule={onRemoveModule}
            editModule={editModule}
            updateModule={updateModule}
            isFaculty={isFaculty}
          >
            {module.lessons?.map((lesson) => (
              <Lesson key={lesson._id} title={lesson.name} />
            ))}
          </Module>
        ))}
      </ul>
    </div>
  );
}
