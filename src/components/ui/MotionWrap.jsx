import { motion } from 'framer-motion';
import { clsx } from '../../utils/cn';

export const FadeIn = ({ children, delay = 0, className = '', ...props }) => (
  <motion.div
    initial={{ opacity: 0, y: 16 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.5, delay, ease: [0.16, 1, 0.3, 1] }}
    className={className}
    {...props}
  >
    {children}
  </motion.div>
);

export const StaggerContainer = ({ children, className = '', staggerChildren = 0.06, delayChildren = 0 }) => (
  <motion.div
    initial="hidden"
    animate="visible"
    variants={{
      hidden: {},
      visible: {
        transition: { staggerChildren, delayChildren },
      },
    }}
    className={className}
  >
    {children}
  </motion.div>
);

export const StaggerItem = ({ children, className = '', ...props }) => (
  <motion.div
    variants={{
      hidden: { opacity: 0, y: 20 },
      visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.16, 1, 0.3, 1] } },
    }}
    className={className}
    {...props}
  >
    {children}
  </motion.div>
);

export const HoverLift = ({ children, className = '', scale = 1.02, y = -4 }) => (
  <motion.div
    whileHover={{ scale, y, transition: { type: 'spring', stiffness: 400, damping: 20 } }}
    className={clsx(className)}
  >
    {children}
  </motion.div>
);
