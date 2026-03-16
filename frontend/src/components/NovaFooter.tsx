import { motion } from "framer-motion";

const NovaFooter = () => (
  <motion.div
    initial={{ opacity: 0 }}
    animate={{ opacity: 1 }}
    transition={{ delay: 0.5 }}
    className="w-full py-3 text-center border-t border-border bg-card/50"
  >
    <p className="text-xs text-muted-foreground">
      ⚡ Powered by <span className="text-primary font-medium">Amazon Nova</span> | Built on <span className="font-medium text-foreground/70">AWS</span>
    </p>
  </motion.div>
);

export default NovaFooter;
