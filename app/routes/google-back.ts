import type { LoaderFunctionArgs } from "react-router";
import { googleFinish } from "../.server/auth";

export const loader = ({ request }: LoaderFunctionArgs) => googleFinish(request);
