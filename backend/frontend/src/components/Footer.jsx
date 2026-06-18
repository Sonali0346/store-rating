const Footer = () => {
  return (
    <footer className="w-full bg-white border-t mt-8">
      <div className="container py-6 flex items-center justify-between text-sm text-gray-600">
        <div>© {new Date().getFullYear()} Store Rating</div>
        <div className="flex gap-4">
          <a href="#" className="text-gray-600">Privacy</a>
          <a href="#" className="text-gray-600">Terms</a>
          <a href="#" className="text-gray-600">Contact</a>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
