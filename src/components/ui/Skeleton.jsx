import { clsx } from '../../utils/cn';

const Skeleton = ({ className = '', ...props }) => {
  return (
    <div
      className={clsx('skeleton rounded-xl', className)}
      {...props}
    />
  );
};

export default Skeleton;
