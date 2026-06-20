import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

const incidentOutputShape = {
  incident_id: "",
  severity: "low|medium|high|critical",
  confidence: 0,
  root_cause: "",
  affected_services: [],
  affected_users_estimate: 0,
  deployment_correlation: false,
  recommended_actions: [],
  rollback_required: false,
  risk_level: "low|medium|high",
  similar_incidents: [],
  human_approval_required: false
};

export async function POST() {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  return NextResponse.json({
    ok: true,
    agent: "devops-incident-analysis",
    output_shape: incidentOutputShape,
    rules: [
      "Do not fabricate data",
      "Escalate if confidence < 70",
      "Require approval for critical incidents",
      "Prioritize auth and payment failures",
      "Retry analysis up to 3 times if uncertain"
    ]
  });
}
