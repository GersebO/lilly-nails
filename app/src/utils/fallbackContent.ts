// Contenido de respaldo si la API no responde. Copia de api/src/scripts/seedContent.ts.
// Un id vacío indica que la solicitud no se puede guardar: solo se abre WhatsApp.
import type { IGalleryItem } from '@/store/interfaces/galleryItem.interface'
import type { IPublicSettings } from '@/store/interfaces/setting.interface'
import type { IService } from '@/store/interfaces/service.interface'

const base = { createdAt: '', updatedAt: null }

const services = [
  {
    name: "Esmaltado Permanente",
    description:
      "Color duradero e impecable por más de 15 a 21 días. Incluye preparación completa de la cutícula, limado y finalización con brillo espejo o efecto matte.",
    features: ["Secado en lámpara LED/UV", "Hidratación con aceites esenciales"],
    priceClp: 12000,
    priceType: "from",
    icon: "paintbrush",
  },
  {
    name: "Softgel Tips Completos",
    description:
      "Extensión moderna de gel ligero y ultra resistente. Brinda un aspecto fino, natural y no daña tu uña base. Perfectas para un largo soñado inmediato.",
    features: ["Largo y forma a elección", "Incluye esmaltado liso"],
    priceClp: 18000,
    priceType: "from",
    icon: "gem",
    featured: true,
  },
  {
    name: "Polygel & Kapping",
    description:
      "La combinación perfecta entre acrílico y gel. Ideal para uñas débiles o quebradizas que buscan máxima resistencia sin perder ligereza.",
    features: ["Fuerza y durabilidad superior", "Estructuración perfecta"],
    priceClp: 20000,
    priceType: "from",
    icon: "shield",
  },
  {
    name: "Manicura Rusa / Combinada",
    description:
      "Limpieza profunda con torno y tijera de precisión. Permite que el esmalte se aplique bajo la cutícula para que el crecimiento tarde más en notarse.",
    priceClp: 10000,
    priceType: "from",
    icon: "hand",
  },
  {
    name: "Nail Art a Mano Alzada",
    description:
      "Flores delicadas, efecto mariposa, francesas de colores pastel, piedras, efecto cromo y glitter. Hacemos realidad la inspiración que traigas de Pinterest.",
    priceClp: 1000,
    priceType: "from",
    priceUnit: "por uña",
    icon: "palette",
  },
  {
    name: "Retiro Cuidadoso & Spa",
    description:
      "Retiro profesional y seguro sin debilitar tu uña natural. Incluye tratamiento nutritivo, fortalecedor de queratina y suave masaje relajante.",
    priceClp: 5000,
    priceType: "fixed",
    icon: "heart",
  },
]

const works = [
  {
    title: "French Floral",
    subtitle: "Margaritas & Menta",
    description: "Softgel almendrado con punta en tono menta/turquesa y detalles de margaritas a mano alzada.",
    emoji: "🌸",
    gradientKey: "mint",
  },
  {
    title: "Glitter Elegante",
    subtitle: "Destellos sutiles",
    description: "Esmaltado permanente nude con lluvia de glitter fino plateado y destellos.",
    emoji: "✨",
    gradientKey: "lilac",
  },
  {
    title: "Frenchie Pink",
    subtitle: "Borde fucsia pop",
    description: "Línea de sonrisa fina en tono fucsia vibrante con base nude natural.",
    emoji: "💖",
    gradientKey: "pink",
  },
  {
    title: "Butterfly Nail Art",
    subtitle: "Celeste & Lila",
    description: "Diseño romántico con efecto mariposa celeste y puntas lilas pastel.",
    emoji: "🦋",
    gradientKey: "sky",
  },
  {
    title: "Milky White",
    subtitle: "Minimalista pulcro",
    description: "Tono blanco lechoso uniforme, prolijo y sofisticado para toda ocasión.",
    emoji: "🤍",
    gradientKey: "milk",
  },
  {
    title: "Chrome Effect",
    subtitle: "Acabado metálico",
    description: "Polvo cromo dorado/bronce con acabado futurista y brillante.",
    emoji: "🪞",
    gradientKey: "gold",
  },
  {
    title: "Black Glossy",
    subtitle: "Elegancia sobria",
    description: "Esmaltado en negro profundo con acabado extra brillante y manicura rusa limpia.",
    emoji: "🖤",
    gradientKey: "slate",
  },
  {
    title: "French Geométrico",
    subtitle: "Diseño en V",
    description: "Líneas angulares estilizadas que estilizan la forma de la uña.",
    emoji: "💅",
    gradientKey: "blush",
  },
]

export const fallbackServices: IService[] = services.map((item, index) => ({
  ...item,
  ...base,
  id: '',
  features: item.features ?? [],
  priceUnit: item.priceUnit ?? null,
  featured: item.featured ?? false,
  priceType: item.priceType as IService['priceType'],
  active: true,
  sortOrder: index + 1,
}))

export const fallbackWorks: IGalleryItem[] = works.map((item, index) => ({
  ...item, ...base, id: '', imagePath: null, thumbPath: null, published: true, sortOrder: index + 1,
}))

export function fallbackSettings(whatsappPhone: string): IPublicSettings {
  return {
    whatsappPhone,
    instagramUser: 'lilly.nails.05',
    availability: 'available',
    profileImagePath: null,
    hero: {
      badge: "Emprendimiento guiado por Dios",
      location: "San Joaquín",
      title: "Uñas hermosas con",
      titleAccent: "amor y dedicación",
      description:
        "Bienvenida a lilly.nails.05. Dale a tus manos el cuidado y estilo que merecen con técnicas profesionales de esmaltado permanente, softgel y diseños personalizados que te harán brillar.",
      trustItems: ["Productos de alta calidad", "Esterilización rigurosa", "Atención personalizada"],
      ownerName: "Ayline",
      showcaseTitle: "French Color & Soft Gel",
      showcaseDescription: "Diseños sutiles con flores primaverales y destellos glitter",
      highlightLabel: "Tendencia actual",
      happyClientsLabel: "Clientes felices",
      floatingTitle: "Manicura en tendencia",
      floatingText: "Softgel & Esmaltado",
    },
    about: {
      title: "¡Hola! Soy Ayline ✨",
      paragraphs: [
        "Soy la creadora detrás de @lilly.nails.05. Este es un proyecto nacido desde el corazón, con fe y guiado por Dios, enfocado en regalarte un momento de autocuidado, relajación y unas manos que hablen de ti.",
        "Me enfoco en trabajar con paciencia, prolijidad y materiales seguros para no maltratar tu uña natural. Ya sea que busques algo tierno, minimalista o un diseño cargado de brillo para una ocasión especial, estaré feliz de recibirte en mi espacio.",
      ],
      highlights: [
        { title: "100%", text: "Amor y dedicación en cada detalle" },
        { title: "Higiene", text: "Herramientas desinfectadas y seguras" },
      ],
    },
  }
}
