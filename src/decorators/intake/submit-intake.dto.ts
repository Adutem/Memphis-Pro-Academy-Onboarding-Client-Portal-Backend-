import { Transform } from "class-transformer";
import {
  ArrayNotEmpty,
  IsArray,
  IsDefined,
  IsEmail,
  IsIn,
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
} from "class-validator";
import { INTAKE_INTERESTS } from "@/constants";

const trim = ({ value }: { value: unknown }) => (typeof value === "string" ? value.trim() : value);

// Multipart bodies give a string for one value and an array for several
const toArray = ({ value }: { value: unknown }) =>
  Array.isArray(value) ? value : value === undefined || value === "" ? [] : [value];

export class SubmitIntakeDto {
  @Transform(trim)
  @IsDefined({ message: "Please provide your first name" })
  @IsString()
  @IsNotEmpty({ message: "Please provide your first name" })
  @MaxLength(100, { message: "First name is too long" })
  readonly firstName!: string;

  @Transform(trim)
  @IsDefined({ message: "Please provide your last name" })
  @IsString()
  @IsNotEmpty({ message: "Please provide your last name" })
  @MaxLength(100, { message: "Last name is too long" })
  readonly lastName!: string;

  @Transform(trim)
  @IsDefined({ message: "Please provide your email" })
  @IsEmail({}, { message: "Please provide a valid email" })
  @MaxLength(254, { message: "Email is too long" })
  readonly email!: string;

  @Transform(trim)
  @IsDefined({ message: "Please provide your phone number" })
  @Matches(/^\+?[\d\s().-]{7,25}$/, { message: "Please provide a valid phone number" })
  readonly phone!: string;

  @Transform(trim)
  @IsDefined({ message: "Please provide your address" })
  @IsString()
  @IsNotEmpty({ message: "Please provide your address" })
  @MaxLength(200, { message: "Address is too long" })
  readonly address!: string;

  @Transform(trim)
  @IsDefined({ message: "Please provide your country" })
  @IsString()
  @IsNotEmpty({ message: "Please provide your country" })
  @MaxLength(100, { message: "Country is too long" })
  readonly country!: string;

  @Transform(trim)
  @IsDefined({ message: "Please provide your city" })
  @IsString()
  @IsNotEmpty({ message: "Please provide your city" })
  @MaxLength(100, { message: "City is too long" })
  readonly city!: string;

  @Transform(trim)
  @IsDefined({ message: "Please provide your state" })
  @IsString()
  @IsNotEmpty({ message: "Please provide your state" })
  @MaxLength(100, { message: "State is too long" })
  readonly state!: string;

  @Transform(trim)
  @IsDefined({ message: "Please provide your postal code" })
  @IsString()
  @IsNotEmpty({ message: "Please provide your postal code" })
  @MaxLength(20, { message: "Postal code is too long" })
  readonly postalCode!: string;

  @Transform(trim)
  @IsDefined({ message: "Please tell us which credit monitoring service you use" })
  @IsString()
  @IsNotEmpty({ message: "Please tell us which credit monitoring service you use" })
  @MaxLength(100, { message: "Credit monitoring service is too long" })
  readonly creditMonitoringService!: string;

  @Transform(trim)
  @IsDefined({ message: "Please provide your credit monitoring username" })
  @IsString()
  @IsNotEmpty({ message: "Please provide your credit monitoring username" })
  @MaxLength(200, { message: "Credit monitoring username is too long" })
  readonly creditMonitoringUsername!: string;

  // Not trimmed: passwords may legitimately start or end with a space
  @IsDefined({ message: "Please provide your credit monitoring password" })
  @IsString()
  @IsNotEmpty({ message: "Please provide your credit monitoring password" })
  @MaxLength(200, { message: "Credit monitoring password is too long" })
  readonly creditMonitoringPassword!: string;

  @Transform(trim)
  @IsDefined({ message: "Please provide your SSN" })
  @IsString()
  @IsNotEmpty({ message: "Please provide your SSN" })
  @Matches(/^\d{4}$/, { message: "Enter the last 4 digits of your SSN or your secret code" })
  readonly ssn!: string;

  @Transform(trim)
  @IsDefined({ message: "Please provide your Equifax username" })
  @IsString()
  @IsNotEmpty({ message: "Please provide your Equifax username" })
  @MaxLength(200, { message: "Equifax username is too long" })
  readonly equifaxUsername!: string;

  // Not trimmed: passwords may legitimately start or end with a space
  @IsDefined({ message: "Please provide your Equifax password" })
  @IsString()
  @IsNotEmpty({ message: "Please provide your Equifax password" })
  @MaxLength(200, { message: "Equifax password is too long" })
  readonly equifaxPassword!: string;

  @Transform(trim)
  @IsDefined({ message: "Please provide your TransUnion username" })
  @IsString()
  @IsNotEmpty({ message: "Please provide your TransUnion username" })
  @MaxLength(200, { message: "TransUnion username is too long" })
  readonly transunionUsername!: string;

  // Not trimmed: passwords may legitimately start or end with a space
  @IsDefined({ message: "Please provide your TransUnion password" })
  @IsString()
  @IsNotEmpty({ message: "Please provide your TransUnion password" })
  @MaxLength(200, { message: "TransUnion password is too long" })
  readonly transunionPassword!: string;

  @Transform(trim)
  @IsDefined({ message: "Please provide your Experian username" })
  @IsString()
  @IsNotEmpty({ message: "Please provide your Experian username" })
  @MaxLength(200, { message: "Experian username is too long" })
  readonly experianUsername!: string;

  // Not trimmed: passwords may legitimately start or end with a space
  @IsDefined({ message: "Please provide your Experian password" })
  @IsString()
  @IsNotEmpty({ message: "Please provide your Experian password" })
  @MaxLength(200, { message: "Experian password is too long" })
  readonly experianPassword!: string;

  @Transform(toArray)
  @IsArray({ message: "Please select what you are interested in" })
  @ArrayNotEmpty({ message: "Please select what you are interested in" })
  @IsIn(INTAKE_INTERESTS as unknown as string[], {
    each: true,
    message: "Please select a valid option",
  })
  readonly interests: string[] = []; // default keeps the "select one" message when the key is missing

  @Transform(trim)
  @IsOptional()
  @IsString()
  @MaxLength(200, { message: "Referred by is too long" })
  readonly referredBy?: string;

  /** Honeypot: hidden from people in the UI, so only bots fill it in. */
  @IsOptional()
  @IsString()
  readonly companyWebsite?: string;
}
