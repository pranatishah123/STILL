import type { CSSProperties, ElementType, ReactNode } from 'react'
import useInView from '../hooks/useInView'

type RevealProps = { as?: ElementType; className?: string; children: ReactNode; delay?: number; id?: string; [key: string]: unknown }

export default function Reveal({ as: Tag = 'div', className = '', children, delay = 0, ...props }: RevealProps) {
  const { ref, isInView } = useInView<HTMLElement>()
  const style = { '--reveal-delay': `${delay}ms` } as CSSProperties
  return <Tag ref={ref} className={`reveal${isInView ? ' reveal-visible' : ''}${className ? ` ${className}` : ''}`} style={style} {...props}>{children}</Tag>
}
