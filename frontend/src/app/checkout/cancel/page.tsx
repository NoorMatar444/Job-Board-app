import Link from 'next/link';
import classes from '../../employer/employer.module.css';

export default function Cancel() {
  return (
    <div className={classes.page}>
      <div className={classes.inner}>
        <div className={classes.card}>
          <p>Checkout canceled. The job was not featured.</p>
          <Link className={classes.primary} href="/employer/jobs">
            Back to my jobs
          </Link>
        </div>
      </div>
    </div>
  );
}
