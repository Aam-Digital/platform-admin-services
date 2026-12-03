import { ApiPropertyOptional } from "@nestjs/swagger";
import { IsBoolean, ValidateIf } from "class-validator";

// Not @IsOptional(), which would let `null` through as if the field were
// absent: `null` has no meaning here, so it is refused like any other
// non-boolean.
const isPresent = (_: unknown, value: unknown) => value !== undefined;

export class UpdateFeaturesDto {
  @ApiPropertyOptional({
    description:
      "`true` switches `permissions` on, `false` off; leaving the field out " +
      "keeps what is stored.",
    example: true,
  })
  @ValidateIf(isPresent)
  @IsBoolean()
  permissions?: boolean;
}
