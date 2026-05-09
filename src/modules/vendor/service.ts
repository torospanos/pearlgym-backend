import { MedusaService } from "@medusajs/framework/utils"
import Vendor from "./models/vendor"
import VendorItem from "./models/vendor_product"
import Commission from "./models/commission"

class VendorModuleService extends MedusaService({ Vendor, VendorItem, Commission }) {}

export default VendorModuleService
