import { createFileRoute } from "@tanstack/react-router";
import { EmployeeListPage } from "@/components/admin/EmployeeListPage";

export const Route = createFileRoute("/_authenticated/admin/teachers")({
  component: () => <EmployeeListPage kind="teacher" />,
});
