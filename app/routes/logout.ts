import { redirect, type ActionFunctionArgs } from "react-router";
import { signOut } from "../.server/auth";

export const loader = () => redirect("/");
export const action = ({ request }: ActionFunctionArgs) => signOut(request);
