const links = [
  { href: "/", label: "Home" },
  { href: "/donor", label: "Donate" },
  { href: "/receiver", label: "Receive" },
  { href: "/volunteer", label: "Volunteer" },
];

export default function Navbar() {
  return (
    <header className="site-header">
      <a className="brand" href="/">
        GreenPlate
      </a>
      <nav aria-label="Main navigation">
        {links.map((link) => (
          <a key={link.href} href={link.href}>
            {link.label}
          </a>
        ))}
        <a href="/login">Log in</a>
        <a className="nav-cta" href="/register">
          Join us
        </a>
      </nav>
    </header>
  );
}
