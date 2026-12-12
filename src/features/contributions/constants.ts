import type { ContributionStatus } from "@prisma/client";

export const CONTRIBUTION_STATUSES: ContributionStatus[] = ["NEW", "IN_REVIEW", "CONTACTED", "ACCEPTED", "PUBLISHED", "DECLINED"];
