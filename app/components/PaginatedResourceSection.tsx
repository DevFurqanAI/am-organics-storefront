import * as React from 'react';
import {Pagination} from '@shopify/hydrogen';

/**
 * <PaginatedResourceSection> encapsulates the previous and next pagination behaviors throughout your application.
 */
export function PaginatedResourceSection<NodesType>({
  connection,
  children,
  ariaLabel,
  resourcesClassName,
  emptyStateMessage,
}: {
  connection: React.ComponentProps<typeof Pagination<NodesType>>['connection'];
  children: React.FunctionComponent<{node: NodesType; index: number}>;
  ariaLabel?: string;
  resourcesClassName?: string;
  emptyStateMessage?: React.ReactNode;
}) {
  return (
    <Pagination connection={connection}>
      {({nodes, isLoading, PreviousLink, NextLink}) => {
        if (nodes.length === 0) {
          return (
            <div className="flex flex-col items-center gap-2 border border-dashed border-ink/15 py-16 text-center">
              <p className="font-body text-sm text-ink/60">
                {emptyStateMessage ?? 'Nothing to show here yet.'}
              </p>
            </div>
          );
        }

        const resourcesMarkup = nodes.map((node, index) =>
          children({node, index}),
        );

        return (
          <div>
            <div className="mb-10 flex justify-center">
              <PreviousLink className="font-body text-xs uppercase tracking-[0.2em] text-amber/80 transition-colors hover:text-ink">
                {isLoading ? (
                  'Loading…'
                ) : (
                  <span>
                    <span aria-hidden="true">↑</span> Load previous
                  </span>
                )}
              </PreviousLink>
            </div>
            {resourcesClassName ? (
              <div
                aria-label={ariaLabel}
                className={resourcesClassName}
                role={ariaLabel ? 'region' : undefined}
              >
                {resourcesMarkup}
              </div>
            ) : (
              resourcesMarkup
            )}
            <div className="mt-14 flex justify-center">
              <NextLink className="font-body text-xs uppercase tracking-[0.2em] text-amber/80 transition-colors hover:text-ink">
                {isLoading ? (
                  'Loading…'
                ) : (
                  <span>
                    Load more <span aria-hidden="true">↓</span>
                  </span>
                )}
              </NextLink>
            </div>
          </div>
        );
      }}
    </Pagination>
  );
}