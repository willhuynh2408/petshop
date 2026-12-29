import type { LoaderFunctionArgs } from "react-router";
import { googleStart } from "../.server/auth";

export const loader = ({ request }: LoaderFunctionArgs) => googleStart(request);
