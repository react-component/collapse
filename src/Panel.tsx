import { clsx } from 'clsx';
import CSSMotion from '@rc-component/motion';
import { isNonNullable, isReactRenderable, KeyCode, useId } from '@rc-component/util';
import React from 'react';
import type { CollapsePanelProps } from './interface';
import PanelContent from './PanelContent';

const CollapsePanel = React.forwardRef<HTMLDivElement, CollapsePanelProps>((props, ref) => {
  const {
    showArrow = true,
    headerClass,
    isActive,
    onItemClick,
    forceRender,
    className,
    classNames: customizeClassNames = {},
    styles = {},
    prefixCls,
    collapsible,
    accordion,
    panelKey,
    extra,
    header,
    expandIcon,
    openMotion,
    destroyOnHidden,
    children,
    ...resetProps
  } = props;

  const disabled = collapsible === 'disabled';

  const ifExtraExist = isNonNullable(extra) && typeof extra !== 'boolean';

  const panelId = useId();

  const collapsibleProps = {
    onClick: () => {
      onItemClick?.(panelKey);
    },
    onKeyDown: (e: React.KeyboardEvent) => {
      if (disabled || e.target !== e.currentTarget) {
        return;
      }
      // A held key fires repeated keydown events; only the initial press should toggle
      if (e.key === 'Enter' || e.keyCode === KeyCode.ENTER || e.which === KeyCode.ENTER) {
        if (!e.repeat) {
          onItemClick?.(panelKey);
        }
      } else if (e.key === ' ') {
        // Keep preventing page scroll while space is held down
        e.preventDefault();
        if (!e.repeat) {
          onItemClick?.(panelKey);
        }
      }
    },
    role: accordion ? 'tab' : 'button',
    ['aria-selected']: accordion ? isActive : undefined,
    ['aria-expanded']: isActive,
    // The panel content is not mounted while collapsed, so only reference it when expanded
    ['aria-controls']: isActive ? panelId : undefined,
    ['aria-disabled']: disabled,
    tabIndex: disabled ? -1 : 0,
  };

  // ======================== Icon ========================
  // In header mode the title already provides the accordion tab for this panel.
  const iconTriggerProps =
    accordion && collapsible === 'header'
      ? { onClick: collapsibleProps.onClick }
      : collapsibleProps;
  const iconNodeInner =
    typeof expandIcon === 'function' ? expandIcon(props) : <i className="arrow" />;
  const iconNode = isReactRenderable(iconNodeInner) && (
    <div
      className={clsx(`${prefixCls}-expand-icon`, customizeClassNames?.icon)}
      style={styles?.icon}
      {...(['header', 'icon'].includes(collapsible) ? iconTriggerProps : {})}
    >
      {iconNodeInner}
    </div>
  );

  const collapsePanelClassNames = clsx(
    `${prefixCls}-item`,
    {
      [`${prefixCls}-item-active`]: isActive,
      [`${prefixCls}-item-disabled`]: disabled,
    },
    className,
  );

  const headerClassName = clsx(
    headerClass,
    `${prefixCls}-header`,
    {
      [`${prefixCls}-collapsible-${collapsible}`]: !!collapsible,
    },
    customizeClassNames?.header,
  );

  // ======================== HeaderProps ========================
  const headerProps: React.HTMLAttributes<HTMLDivElement> = {
    className: headerClassName,
    style: styles?.header,
    ...(['header', 'icon'].includes(collapsible) ? {} : collapsibleProps),
  };

  // ======================== Render ========================
  return (
    <div {...resetProps} ref={ref} className={collapsePanelClassNames}>
      <div {...headerProps}>
        {showArrow && iconNode}
        <span
          className={clsx(`${prefixCls}-title`, customizeClassNames?.title)}
          style={styles?.title}
          {...(collapsible === 'header' ? collapsibleProps : {})}
        >
          {header}
        </span>
        {ifExtraExist && <div className={`${prefixCls}-extra`}>{extra}</div>}
      </div>
      <CSSMotion
        visible={isActive}
        leavedClassName={`${prefixCls}-panel-hidden`}
        {...openMotion}
        forceRender={forceRender}
        removeOnLeave={destroyOnHidden}
      >
        {({ className: motionClassName, style: motionStyle }, motionRef) => {
          return (
            <PanelContent
              ref={motionRef}
              prefixCls={prefixCls}
              className={motionClassName}
              classNames={customizeClassNames}
              style={motionStyle}
              styles={styles}
              isActive={isActive}
              forceRender={forceRender}
              id={panelId}
              role={accordion ? 'tabpanel' : undefined}
            >
              {children}
            </PanelContent>
          );
        }}
      </CSSMotion>
    </div>
  );
});

export default CollapsePanel;
