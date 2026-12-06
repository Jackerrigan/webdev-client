"use client";

import { useParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import type { User } from "../../../../account/users/page";
import * as client from "../../../client";
import PeopleTable from "../Table";

export default function PeopleTablePage() {
  const params = useParams<{ cid: string }>();
  const cid = params.cid ?? "RS101";
  const [users, setUsers] = useState<User[]>([]);

  const fetchUsers = useCallback(async () => {
    const enrolled = await client.findUsersForCourse(cid);
    setUsers(enrolled);
  }, [cid]);

  useEffect(() => {
    client.findUsersForCourse(cid).then(setUsers);
  }, [cid]);

  return <PeopleTable users={users} fetchUsers={() => void fetchUsers()} />;
}
