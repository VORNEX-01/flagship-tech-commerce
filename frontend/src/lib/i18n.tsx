import { useMemo, type ReactNode } from "react"
import { LanguageContext } from "./LanguageContext"

export type Language = "en"

const en: Record<string,string> = {
  announcement:"PORTFOLIO DEMONSTRATION — NO REAL PURCHASES OR PAYMENTS", shop:"The store", edit:"Point of view", approach:"Our approach", journal:"Journal", signIn:"Sign in", signOut:"Sign out", bag:"Bag",
  announcementLink:"Explore the collection", heroExplore:"Explore the edit", heroView:"Our point of view", account:"Account", searchPlaceholder:"Search products and categories", closeSearch:"Clear search",
  kicker1:"THE NEXT EVERYDAY", kicker2:"SOUND, REFINED", kicker3:"DESIGNED TO MOVE", heroTitle1a:"Technology,", heroTitle1b:"reconsidered.", heroTitle2a:"Sound without", heroTitle2b:"compromise.", heroTitle3a:"Move through", heroTitle3b:"your day.", slide1:"Make room for better ideas.", slide2:"Find your frequency.", slide3:"Everyday, made intentional.",
  heroDesc1:"Tools for the way you think, work, create and move. A sharper point of view on the things you use every day.", heroDesc2:"A considered selection of personal audio, built around clarity, comfort and the details that matter.", heroDesc3:"Connected essentials that keep up with your pace — without asking for more attention than they deserve.",
  explore:"Explore the edit", ourView:"Our point of view", selected:"THOUGHTFULLY SELECTED. NEVER RANDOM.", slideLabel:"FEATURED EDIT",
  lessBetter:"LESS, BUT BETTER.", manifesto:"Not more technology.", manifestoAccent:"Better choices.", exploreIntent:"EXPLORE BY INTENTION / 01", findNext:"Find your", nextThing:"next thing.", viewStore:"VIEW THE FULL STORE",
  allProducts:"All products", computing:"Computing", mobile:"Mobile", audio:"Audio", photography:"Photography", wearables:"Wearables",
  computingDesc:"Workstations / displays / accessories", mobileDesc:"Phones / tablets / essentials", audioDesc:"Sound / studio / listening", photographyDesc:"Cameras / lenses / capture", wearablesDesc:"Watches / health / movement", discover:"DISCOVER",
  designTicker:"DESIGN THAT EARNS ITS PLACE", technologyTicker:"TECHNOLOGY WITH INTENTION", signalTicker:"LESS NOISE. MORE SIGNAL.",
  index:"THE KÆZØN INDEX / 2026", selectedIntent:"Selected with intent.", presented:"Presented without noise.", scrollExplore:"SCROLL TO EXPLORE",
  catalogEyebrow:"THE CURRENT SELECTION", catalogTitle:"Considered essentials.", catalogIntro:"Product listings include a reference source and the date their details were last checked.",
  syncing:"SYNCING CATALOG", connecting:"Connecting to the product catalog…", noProducts:"Good products deserve proper research.", noProductsDesc:"The catalog is being curated. Product listings appear only after specifications, pricing sources, and verification dates have been checked.",
  imagePending:"PRODUCT IMAGE AWAITING RIGHTS CLEARANCE", source:"Product source", checked:"Checked", availabilityUnknown:"Availability unverified", manufacturerPrice:"Manufacturer reference price", observedPrice:"Observed store listing", notLive:"Not live-synced",
  selectedTag:"SELECTED", demoPrice:"Demo price", noCategories:"No categories match that search. Try another term.", catalogError:"Catalog connection unavailable.", retry:"Retry",
  editorialEyebrow:"A DIFFERENT KIND OF STORE / 02", editorialTitle:"Good design is", editorialAccent:"felt, not announced.", editorialDesc:"We look beyond the spec sheet. We pay attention to the experience, the craft and the small decisions that make technology worth living with.", principles:"THE KÆZØN PRINCIPLES", fieldNotes:"FIELD NOTES / 001",
  filter:"OUR FILTER", useful:"Useful by nature.", exceptional:"Exceptional by design.", filterDesc:"Every product should have a reason to be here. That is the standard.", selection:"MEET THE SELECTION",
  journalEyebrow:"THE JOURNAL / 03", signal:"Signal over", noise:"noise.", journalDesc:"Occasional notes on products, design and the technology shaping everyday life.", email:"YOUR EMAIL ADDRESS", emailPlaceholder:"you@example.com", subscribe:"Subscribe", newsletterDemo:"Demo interface — newsletter delivery will be connected later.",
  footerLine:"Technology, considered.", footerAccent:"For the life you're building.", backTop:"BACK TO TOP", demoStore:"PORTFOLIO DEMONSTRATION", footerStandard:"INDEPENDENTLY CURATED / CLEARLY SOURCED",
  backStore:"Back to the store", overview:"Overview", specifications:"Specifications", addToBag:"Add to demo bag", demoOnly:"Demo storefront. Orders and payment are not enabled.", productImagePending:"PRODUCT PHOTOGRAPHY PENDING", referenceOnly:"Reference only, not live-synced.", sourceLink:"View manufacturer/source reference", infoChecked:"Information checked",
  accountOverview:"Account overview", close:"Close", shoppingBag:"Shopping bag", decreaseQuantity:"Decrease quantity", increaseQuantity:"Increase quantity", removeItem:"Remove item", noOrders:"No demo orders yet", demoAccountNote:"Demo account access only", orderHistory:"Order history", noPlaceholderProducts:"No placeholder products", accountKicker:"YOUR KÆZØN ACCOUNT", welcomeBack:"Welcome back.", createHeadline:"A better way to shop.", loginDesc:"Sign in to view your account and demo orders.", registerDesc:"Create an account to save your cart and explore the demo checkout.", firstName:"First name", lastName:"Last name", emailAddress:"Email address", username:"Username", password:"Password", pleaseWait:"Please wait…", createAccount:"Create account", newHere:"New here?", alreadyAccount:"Already have an account?", switchCreate:"Create an account", switchLogin:"Sign in", authDemo:"Demo storefront. Orders and checkout are simulated; no payment is taken.",
  cartKicker:"YOUR SELECTION", cartTitle:"Shopping bag", emptyBag:"YOUR BAG IS EMPTY", emptyBagDesc:"Thoughtful choices start with the right essentials.", subtotal:"Subtotal", checkoutNote:"Demo shipping and tax are calculated at checkout. No payment is processed.", demoCheckout:"Continue to demo checkout", processing:"Processing…", demoOrderCreated:"Demo order created", reference:"Reference", total:"Total",
  inStock:"In stock", lowStock:"Low stock", outOfStock:"Out of stock", preorder:"Pre-order", demoInventory:"Demo inventory", addedToBag:"Added to your demo bag.", signInToAdd:"Sign in from the storefront before adding items to your bag.", unableAdd:"Unable to add this product.", productNotFound:"Product not found.", loadingDetails:"Loading product details…", sourceTrust:"Product information is linked to its source and verification date.",
  menuOpen:"Open menu", menuClose:"Close menu", previousSlide:"Previous slide", nextSlide:"Next slide", pauseSlideshow:"Pause slideshow", playSlideshow:"Play slideshow", scrollProgress:"Page scroll progress", search:"Search", language:"Language", slideOf:"of"
}


export function LanguageProvider({ children }: { children: ReactNode }) {
  const value = useMemo(() => ({
    language: "en" as const,
    t: (key: string) => en[key] ?? key,
  }), [])
  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>
}
