
import Link from "next/link";
import {
  HeartHandshake,
  Mail,
  ArrowRight,
} from "lucide-react";

const quickLinks = [
  { name: "Home", href: "/" },
  { name: "Upcoming Events", href: "/upcoming-events" },
  { name: "Create Event", href: "/create-event" },
  { name: "Login", href: "/login" },
];

export default function Footer() {
  return (
    <footer className="mt-auto border-t border-gray-200 bg-gray-50 text-gray-700 dark:border-gray-800 dark:bg-gray-950 dark:text-gray-300">
      <div className="mx-auto max-w-7xl px-6 py-14">

        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4">

          {/* Brand Section */}
          <div>
            <Link
              href="/"
              className="mb-4 inline-flex items-center gap-2 text-2xl font-bold text-emerald-600"
            >
              <HeartHandshake size={30} />
              KindConnect
            </Link>

            <p className="max-w-sm text-sm leading-7 text-gray-600 dark:text-gray-400">
              Connect with your community, join social service
              events and make a positive difference together.
            </p>

            <p className="mt-4 text-sm font-medium text-emerald-600">
              Together We Can Make a Difference.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="mb-5 text-lg font-bold text-gray-900 dark:text-white">
              Quick Links
            </h3>

            <ul className="space-y-3">
              {quickLinks.map((link) => (
                <li key={link.name}>
                  <Link
                    href={link.href}
                    className="group inline-flex items-center gap-2 text-sm transition hover:text-emerald-600"
                  >
                    <ArrowRight
                      size={15}
                      className="transition group-hover:translate-x-1"
                    />
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Us */}
          <div>
            <h3 className="mb-5 text-lg font-bold text-gray-900 dark:text-white">
              Contact Us
            </h3>

            <p className="mb-4 text-sm text-gray-600 dark:text-gray-400">
              Feel free to get in touch with me.
            </p>

            <a
              href="mailto:hussainperves956@gmail.com"
              className="flex items-center gap-3 text-sm transition hover:text-emerald-600"
            >
              <Mail size={18} className="shrink-0 text-emerald-600" />
              <span className="break-all">
                hussainperves956@gmail.com
              </span>
            </a>
          </div>

          {/* Follow Us */}
          <div>
            <h3 className="mb-5 text-lg font-bold text-gray-900 dark:text-white">
              Follow Us
            </h3>

            <p className="mb-4 text-sm leading-6 text-gray-600 dark:text-gray-400">
              Follow us on social media and stay connected.
            </p>

            <a
              href="https://www.facebook.com/MdHussainParvez12"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Facebook"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-emerald-100 text-emerald-700 transition hover:bg-emerald-600 hover:text-white dark:bg-gray-800 dark:text-emerald-400"
            >
              <span className="text-sm font-bold">f</span>
            </a>
          </div>

        </div>

        {/* Bottom Footer */}
       <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-gray-200 pt-6 text-center dark:border-gray-800 sm:flex-row sm:text-left">
            <p className="text-sm text-gray-500 dark:text-gray-400">
             © {new Date().getFullYear()} KindConnect. All rights reserved.
         </p>

          <p className="text-sm text-gray-500 dark:text-gray-400">
          Made with <span className="text-red-500">♥</span> for a better community.           </p>
          </div>

      </div>
    </footer>
  );
}


// import Link from "next/link";
// import {
//   HeartHandshake,
//   Mail,
//   MapPin,
//   ArrowRight,
// } from "lucide-react";

// const quickLinks = [
//   { name: "Home", href: "/" },
//   { name: "Upcoming Events", href: "/upcoming-events" },
//   { name: "Create Event", href: "/create-event" },
//   { name: "Login", href: "/login" },
// ];

// export default function Footer() {
//   return (
//     <footer className="mt-auto border-t border-gray-200 bg-gray-50 dark:border-gray-800 dark:bg-slate-950">
//       <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">

//         <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4">

//           {/* Brand */}
//           <div>
//             <Link href="/" className="mb-4 inline-flex items-center gap-2.5">
//               <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-600 text-white">
//                 <HeartHandshake size={25} />
//               </div>

//               <div>
//                 <h2 className="text-xl font-extrabold text-gray-900 dark:text-white">
//                   Kind<span className="text-emerald-600">Connect</span>
//                 </h2>
//                 <p className="text-[10px] font-medium tracking-[2px] text-gray-500 dark:text-gray-400">
//                   MAKE A DIFFERENCE
//                 </p>
//               </div>
//             </Link>

//             <p className="max-w-xs text-sm leading-7 text-gray-600 dark:text-gray-400">
//               Connect with your community, join meaningful social service
//               events and make a positive difference together.
//             </p>
//           </div>

//           {/* Quick Links */}
//           <div>
//             <h3 className="mb-5 text-base font-bold text-gray-900 dark:text-white">
//               Quick Links
//             </h3>

//             <ul className="space-y-3">
//               {quickLinks.map((link) => (
//                 <li key={link.href}>
//                   <Link
//                     href={link.href}
//                     className="group inline-flex items-center gap-2 text-sm text-gray-600 transition hover:text-emerald-600 dark:text-gray-400 dark:hover:text-emerald-400"
//                   >
//                     <ArrowRight
//                       size={14}
//                       className="transition group-hover:translate-x-1"
//                     />
//                     {link.name}
//                   </Link>
//                 </li>
//               ))}
//             </ul>
//           </div>

//           {/* Contact */}
//           <div>
//             <h3 className="mb-5 text-base font-bold text-gray-900 dark:text-white">
//               Contact Us
//             </h3>

//             <ul className="space-y-4">
//               <li className="flex items-start gap-3 text-sm text-gray-600 dark:text-gray-400">
//                 <Mail size={18} className="mt-0.5 shrink-0 text-emerald-600" />
//                 <span>Get in touch with our community</span>
//               </li>

//               <li className="flex items-start gap-3 text-sm text-gray-600 dark:text-gray-400">
//                 <MapPin size={18} className="mt-0.5 shrink-0 text-emerald-600" />
//                 <span>Building a better community together</span>
//               </li>
//             </ul>
//           </div>

//           {/* Social */}
//           <div>
//             <h3 className="mb-5 text-base font-bold text-gray-900 dark:text-white">
//               Follow Us
//             </h3>

//             <p className="mb-5 text-sm leading-6 text-gray-600 dark:text-gray-400">
//               Stay connected and be part of our community.
//             </p>

//             {/* <div className="flex items-center gap-3">
//               <a
//                 href="https://www.facebook.com/"
//                 target="_blank"
//                 rel="noopener noreferrer"
//                 aria-label="Facebook"
//                 className="flex h-10 w-10 items-center justify-center rounded-xl border border-gray-200 text-gray-600 transition hover:border-emerald-600 hover:bg-emerald-600 hover:text-white dark:border-gray-700 dark:text-gray-300"
//               >
//                 <Facebook size={19} />
//               </a>

//               <a
//                 href="https://www.instagram.com/"
//                 target="_blank"
//                 rel="noopener noreferrer"
//                 aria-label="Instagram"
//                 className="flex h-10 w-10 items-center justify-center rounded-xl border border-gray-200 text-gray-600 transition hover:border-emerald-600 hover:bg-emerald-600 hover:text-white dark:border-gray-700 dark:text-gray-300"
//               >
//                 <Instagram size={19} />
//               </a>

//               <a
//                 href="https://github.com/"
//                 target="_blank"
//                 rel="noopener noreferrer"
//                 aria-label="GitHub"
//                 className="flex h-10 w-10 items-center justify-center rounded-xl border border-gray-200 text-gray-600 transition hover:border-emerald-600 hover:bg-emerald-600 hover:text-white dark:border-gray-700 dark:text-gray-300"
//               >
//                 <Github size={19} />
//               </a>
//             </div> */}
//           </div>
//         </div>

//         {/* Bottom */}
//         <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-gray-200 pt-6 text-center dark:border-gray-800 sm:flex-row sm:text-left">
//           <p className="text-sm text-gray-500 dark:text-gray-400">
//             © {new Date().getFullYear()} KindConnect. All rights reserved.
//           </p>

//           <p className="text-sm text-gray-500 dark:text-gray-400">
//             Made with <span className="text-red-500">♥</span> for a better community.
//           </p>
//         </div>
//       </div>
//     </footer>
//   );
// }
