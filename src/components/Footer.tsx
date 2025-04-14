const Footer = () => {
  return (
    <footer className="bg-muted py-6">
      <div className="container mx-auto px-4 text-center text-sm text-muted-foreground">
        © {new Date().getFullYear()} IT1F Reviewer. All rights reserved.
      </div>
    </footer>
  );
};

export default Footer;
