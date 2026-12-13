import {
  ArrayNotEmpty,
  IsArray,
  IsBoolean,
  IsNotEmpty,
  IsNumber,
  IsString,
  Min,
} from 'class-validator';

/**
 * DTO for creating a new product.
 *
 * Validation is enforced globally via ValidationPipe (whitelist + forbidNonWhitelisted),
 * so missing/invalid fields or unknown properties return HTTP 400.
 */
export class CreateProductDto {
  @IsString()
  @IsNotEmpty()
  name!: string;

  @IsString()
  @IsNotEmpty()
  description!: string;

  @IsNumber()
  @Min(0)
  price!: number;

  @IsString()
  @IsNotEmpty()
  category!: string;

  @IsArray()
  @ArrayNotEmpty()
  @IsString({ each: true })
  sizes!: string[];

  @IsArray()
  @ArrayNotEmpty()
  @IsString({ each: true })
  colors!: string[];

  @IsBoolean()
  inStock!: boolean;
}
