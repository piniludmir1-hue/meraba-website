export type {Model as Design} from '@/lib/studio/schema'
import type {Model as Design} from '@/lib/studio/schema'

export const conceptLabel = 'Design Concept'

export function designName(model: Design) {
  return model.name + (model.concept ? ', ' + conceptLabel : '')
}

export function designTitle(model: Design) {
  return model.name + ' · No. ' + model.number + (model.concept ? ' · ' + conceptLabel : '')
}
