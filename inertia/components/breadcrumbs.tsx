import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb'
import React from 'react'
import { Link } from '@inertiajs/react'
import { BreadcrumbStep } from '..'

type Props = { steps: BreadcrumbStep[] }

export default function Breadcrumbs({ steps }: Props) {
  return (
    <Breadcrumb>
      <BreadcrumbList>
        {steps.map((step, index) => {
          const isLast = index === steps.length - 1

          return (
            <React.Fragment key={step.title}>
              <BreadcrumbItem className={!isLast ? 'hidden md:block' : ''}>
                {isLast ? (
                  <BreadcrumbPage>{step.title}</BreadcrumbPage>
                ) : (
                  <BreadcrumbLink asChild>
                    <Link href={step.href || '#'}>{step.title}</Link>
                  </BreadcrumbLink>
                )}
              </BreadcrumbItem>
              {!isLast && <BreadcrumbSeparator className="hidden md:block" />}
            </React.Fragment>
          )
        })}
      </BreadcrumbList>
    </Breadcrumb>
  )
}
