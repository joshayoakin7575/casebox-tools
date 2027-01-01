export {
  converters,
  converterCategories,
  getConverterBySlug,
  getConverterCategoryGroups,
  type ConverterDefinition as Converter,
  type ConverterCategory,
} from "../../../Casebox Utility-Converter-main/apps/web/src/lib/converters";
import { converters } from "../../../Casebox Utility-Converter-main/apps/web/src/lib/converters";
export const converterMap = Object.fromEntries(converters.map((converter) => [converter.slug, converter]));
