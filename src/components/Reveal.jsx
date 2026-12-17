import { cloneElement, useEffect, useRef } from 'react';

function Reveal({ children, delay = 0 }) {
  const ref = useRef(null);

  useEffect(() => {
    const element = ref.current;
    if (!element) return undefined;

    if (!('IntersectionObserver' in window)) {
      element.classList.add('is-visible');
      return undefined;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          element.classList.add('is-visible');
          observer.unobserve(element);
        }
      },
      { threshold: 0.14, rootMargin: '0px 0px -36px 0px' },
    );

    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return cloneElement(children, {
    className: [children.props.className, 'reveal'].filter(Boolean).join(' '),
    ref,
    style: { ...children.props.style, '--reveal-delay': `${delay}ms` },
  });
}

export default Reveal;
