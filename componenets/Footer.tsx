import { Facebook, Github, Instagram, Linkedin } from "lucide-react";

const socials = [
  { label: "GitHub", href: "https://github.com/sajalpatra", icon: Github },
  { label: "LinkedIn", href: "https://www.linkedin.com/in/sajal-patra-975007275/", icon: Linkedin },
  { label: "Instagram", href: "https://www.instagram.com/sajalpatra2005/", icon: Instagram },
  { label: "Facebook", href: "https://www.facebook.com/profile.php?id=61552904974369", icon: Facebook },
];

export default function Footer() {
  return (
    <footer className="mx-auto flex max-w-7xl flex-col gap-6 border-t border-line px-6 py-8 md:flex-row md:items-center md:justify-between md:px-10">
      <p className="text-muted">
        © {new Date().getFullYear()} Sajal Kanti Patra
      </p>
      <ul className="flex flex-wrap gap-2">
        {socials.map(({ label, href, icon: Icon }) => (
          <li key={label}>
            <a
              href={href}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-lg px-3 py-2.5 font-medium text-muted transition-colors hover:bg-raised hover:text-fg"
            >
              <Icon className="size-4" />
              {label}
            </a>
          </li>
        ))}
      </ul>
    </footer>
  );
}
