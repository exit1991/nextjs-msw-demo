import { http, HttpResponse } from "msw";

export const handlers = [
  http.get("http://localhost:8080/profile", () => {
    return HttpResponse.json({
      id: "demo-user-001",
      name: "MSW Demo User",
      role: "Frontend Engineer",
      updatedAt: new Date().toISOString(),
    });
  }),
];
