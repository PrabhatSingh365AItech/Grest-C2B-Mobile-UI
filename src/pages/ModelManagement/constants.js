import mobileLogo from '../../assets/mobile-logo.png'
import watchLogo from '../../assets/watch_logo.png'
import laptopLogo from '../../assets/laptop-logo.png'

const FALLBACK_ICONS = {
  CTG1: mobileLogo,
  CTG2: watchLogo,
  CTG3: laptopLogo,
}

const FALLBACK_BY_NAME = [
  { test: /phone|mobile/i, icon: mobileLogo },
  { test: /watch/i, icon: watchLogo },
  { test: /laptop|laptop/i, icon: laptopLogo },
]

export const getCategoryIcon = (category) => {
  if (category?.icon) {
    return category.icon
  }
  if (FALLBACK_ICONS[category?.categoryCode]) {
    return FALLBACK_ICONS[category.categoryCode]
  }
  const matched = FALLBACK_BY_NAME.find(({ test }) => test.test(category?.categoryName || ''))
  return matched?.icon || mobileLogo
}

export const getBrandLogo = (brand) => brand?.logo || '/Grest_Logo.jpg'

export const SHADOW =
  'shadow-[1px_1px_2px_0px_rgba(0,0,0,0.158),-1px_-1px_2px_0px_rgba(0,0,0,0.034)]'

export const CARD = `rounded-[0.55rem] bg-white ${SHADOW}`

export const BTN_PRIMARY = `rounded-[0.55rem] bg-primary px-4 py-2 text-white hover:opacity-90 ${SHADOW}`

export const BTN_OUTLINE = `rounded-[0.55rem] border border-primary bg-white px-4 py-2 text-primary hover:bg-rose-50 ${SHADOW}`

export const INPUT =
  'h-10 rounded-[0.55rem] border border-gray-300 bg-white px-3 text-sm outline-none focus:border-primary'

export const LABEL = 'text-sm font-semibold text-gray-600'

export const TH =
  'px-3 py-3 text-sm md:text-[15px] font-semibold tracking-wide whitespace-nowrap align-middle text-center'

export const TD = 'px-3 py-3 text-sm md:text-base text-center align-middle text-gray-700'
