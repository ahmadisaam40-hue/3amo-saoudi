import { Link } from "react-router-dom";
import { MessageCircle } from "lucide-react";

const Footer = () => (
  <footer className="bg-card border-t border-border mt-16">
    <div className="container-app py-12">
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-8">
        <div>
          <h4 className="font-display font-bold text-lg mb-4">أمازون عمو سعودي</h4>
          <p className="text-sm text-muted-foreground leading-relaxed">
            متجرك الموثوق لمنتجات أمازون المرتجعة بأسعار مميزة. عروض حصرية يومياً.
          </p>
        </div>
        <div>
          <h4 className="font-display font-bold text-lg mb-4">روابط سريعة</h4>
          <div className="space-y-2">
            <Link to="/categories" className="block text-sm text-muted-foreground hover:text-foreground transition-colors">التصنيفات</Link>
            <Link to="/offers" className="block text-sm text-muted-foreground hover:text-foreground transition-colors">العروض</Link>
            <Link to="/mystery-box" className="block text-sm text-muted-foreground hover:text-foreground transition-colors">صندوق المفاجآت</Link>
          </div>
        </div>
        <div>
          <h4 className="font-display font-bold text-lg mb-4">تواصل معنا</h4>
          <a
            href="https://wa.me/966500000000"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 text-sm text-accent font-semibold hover:brightness-90 transition-all"
          >
            <MessageCircle size={18} />
            تواصل عبر WhatsApp
          </a>
        </div>
      </div>
      <div className="border-t border-border mt-8 pt-6 text-center">
        <p className="text-xs text-muted-foreground">© 2026 أمازون عمو سعودي. جميع الحقوق محفوظة.</p>
      </div>
    </div>
  </footer>
);

export default Footer;
