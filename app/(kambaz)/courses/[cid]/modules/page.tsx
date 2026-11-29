"use client";
import * as client from "../../client";

import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { useModulesStore } from "../../../store/modulesStore";
import Lesson from "./Lesson";
import Module from "./Module";
import ModulesControls from "./ModulesControls";

export default function Modules() {
  const { cid } = useParams();
  const [moduleName] = useState("");
  const setModules = useModulesStore((state) => state.setModules);
  const addModule = useModulesStore((state) => state.addModule);
  const deleteModule = useModulesStore((state) => state.deleteModule);
  const { modules: allModules, editModule } = useModulesStore();
  const modules = allModules.filter((module) => module.course === cid);
  const updateModule = useModulesStore((state) => state.updateModule);
  const onUpdateModule = async (module) => {
    const saved = await client.updateModule(module);
    updateModule(saved);
  };
  const onRemoveModule = async (moduleId: string) => {
    await client.deleteModule(moduleId);
    deleteModule(moduleId);
  };
  const onAddModule = async () => {
    const created = await client.createModuleForCourse(courseId, {
      name: moduleName,
    });
    addModule(created);
  };
  useEffect(() => {
    const load = async () => {
      setModules(await client.findModulesForCourse(courseId));
    };
    load();
  }, [courseId]);

  return (
    <div>
      <ModulesControls />
      <ul id="wd-modules" className="m-0 list-none p-0">
        {modules.map((module) => (
          <Module
            key={module._id}
            module={module}
            deleteModule={deleteModule}
            editModule={editModule}
            updateModule={updateModule}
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
