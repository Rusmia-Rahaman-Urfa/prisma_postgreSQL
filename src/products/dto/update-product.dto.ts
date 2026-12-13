import { PartialType } from '@nestjs/mapped-types';
import { CreateProductDto } from './create-product.dto.js';

/**
 * DTO for partially updating an existing product.
 *
 * All fields are optional; only provided fields are updated by the service.
 */
export class UpdateProductDto extends PartialType(CreateProductDto) {}
