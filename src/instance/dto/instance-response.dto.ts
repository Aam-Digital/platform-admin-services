import { ApiExtraModels, ApiProperty } from "@nestjs/swagger";
import {
  APP_CONFIG_OVERRIDE_DESCRIPTION,
  BRANDING_DESCRIPTION,
  INSTANCE_MODES,
  INSTANCE_STATUSES,
  InstanceMode,
  InstanceStatus,
  MODE_DESCRIPTION,
  STORAGE_LIMIT_DESCRIPTION,
  VERSION_COMPONENTS,
  VERSIONS_DESCRIPTION,
  FEATURES_DESCRIPTION,
  type InstanceVersions,
} from "../instance.entity";

class InstanceFeatures {
  permissions?: boolean;
}

@ApiExtraModels(InstanceFeatures)
export class InstanceResponseDto {
  @ApiProperty({ example: "my-organization" })
  name: string;

  @ApiProperty({ example: "en-US" })
  locale: string;

  @ApiProperty({ example: "admin@my-organization.org" })
  ownerEmail: string;

  @ApiProperty({ enum: INSTANCE_STATUSES, example: "active" })
  status: InstanceStatus;

  @ApiProperty({
    description:
      "Further hostnames the instance is served on, besides `<name>.<cluster domain>`.",
    example: ["my-organization.aam-digital.com"],
    type: [String],
  })
  alternativeHostnames: string[];

  @ApiProperty({
    description: MODE_DESCRIPTION,
    enum: INSTANCE_MODES,
    example: "standard",
  })
  mode: InstanceMode;

  @ApiProperty({
    description:
      `${APP_CONFIG_OVERRIDE_DESCRIPTION} \`null\` when none are set — the ` +
      "normal case, and also returned to every caller of this endpoint.",
    type: "object",
    additionalProperties: true,
    nullable: true,
    example: null,
  })
  appConfigOverride: Record<string, unknown> | null;

  @ApiProperty({
    description:
      `${STORAGE_LIMIT_DESCRIPTION} \`null\` when unset — the normal case, ` +
      "where the infrastructure's own default applies.",
    nullable: true,
    example: null,
  })
  storageLimit: string | null;

  @ApiProperty({
    description: `${VERSIONS_DESCRIPTION} \`null\` when none is set.`,
    type: "object",
    properties: Object.fromEntries(
      VERSION_COMPONENTS.map((component) => [component, { type: "string" }]),
    ),
    nullable: true,
    example: { "ndb-core": "stable" },
  })
  versions: InstanceVersions | null;

  @ApiProperty({
    description: `${FEATURES_DESCRIPTION} \`null\` when none is on.`,
    nullable: true,
    example: { permissions: true },
  })
  features: InstanceFeatures | null;

  @ApiProperty({
    description:
      `${BRANDING_DESCRIPTION} \`null\` when unset — the normal case, where ` +
      "the default icons are served.",
    nullable: true,
    example: null,
  })
  branding: string | null;
}
