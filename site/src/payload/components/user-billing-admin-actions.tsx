'use client'

import {
  Banner,
  Button,
  CopyToClipboard,
  SelectInput,
  TextInput,
  toast,
  useDocumentInfo,
} from '@payloadcms/ui'
import { useCallback, useState, type ChangeEvent, type CSSProperties, type ReactNode } from 'react'

type UserBilling = {
  stripeCustomerId?: string | null
  stripeSubscriptionId?: string | null
  subscriptionStatus?: string | null
  subscriptionPeriodEnd?: string | null
  subscriptionCancelAtPeriodEnd?: boolean | null
}

type BillingActionResponse = {
  message?: string
  user?: {
    billing?: UserBilling
  }
  coupon?: {
    code: string
  }
}

type PendingConfirm = 'cancel-period-end' | 'cancel-immediate' | 'unlink-customer' | null

const durationOptions = [
  { label: 'Forever', value: 'forever' },
  { label: 'Fixed years', value: 'years' },
]

const inputHeight = 'calc(var(--base) * 2)'

const confirmPanelStyle = {
  background: 'var(--theme-input-bg, var(--theme-elevation-0))',
  border: '1px solid var(--theme-error-500)',
  borderRadius: 'var(--style-radius-m)',
  display: 'grid',
  gap: '0.75rem',
  padding: 'calc(var(--base) * 0.75)',
} as const

function ConfirmPanel({
  cancelLabel,
  confirmLabel,
  description,
  disabled,
  onCancel,
  onConfirm,
  title,
}: {
  cancelLabel: string
  confirmLabel: string
  description: string
  disabled?: boolean
  onCancel: () => void
  onConfirm: () => void
  title: string
}) {
  return (
    <div style={confirmPanelStyle}>
      <div>
        <div
          className="field-label"
          style={{ color: 'var(--theme-error-600)', margin: 0, paddingBottom: 0 }}
        >
          {title}
        </div>
        <p style={{ color: 'var(--theme-text)', marginTop: '0.35rem' }}>{description}</p>
      </div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', alignItems: 'center' }}>
        <Button buttonStyle="secondary" disabled={disabled} margin={false} onClick={onCancel}>
          {cancelLabel}
        </Button>
        <Button
          buttonStyle="primary"
          disabled={disabled}
          margin={false}
          extraButtonProps={{
            style: {
              '--bg-color': 'var(--theme-error-500)',
              '--color': 'var(--theme-elevation-0)',
              '--hover-bg': 'var(--theme-error-600)',
              '--hover-color': 'var(--theme-elevation-0)',
            } as CSSProperties,
          }}
          onClick={onConfirm}
        >
          {confirmLabel}
        </Button>
      </div>
    </div>
  )
}

function CouponFieldButton({
  children,
  disabled,
  onClick,
}: {
  children: ReactNode
  disabled?: boolean
  onClick: () => void
}) {
  return (
    <div className="field-type text" style={{ flex: '0 1 auto', marginBottom: 0 }}>
      <label aria-hidden className="field-label" style={{ visibility: 'hidden' }}>
        Generate
      </label>
      <div className="field-type__wrap">
        <Button
          disabled={disabled}
          extraButtonProps={{
            style: {
              alignItems: 'center',
              boxSizing: 'border-box',
              display: 'inline-flex',
              height: inputHeight,
              minHeight: inputHeight,
            },
          }}
          margin={false}
          onClick={onClick}
        >
          {children}
        </Button>
      </div>
    </div>
  )
}

async function postBillingAction(
  userId: string,
  action: 'cancel-subscription' | 'unlink-customer' | 'generate-coupon',
  body?: Record<string, unknown>,
): Promise<BillingActionResponse> {
  const response = await fetch(`/api/users/billing-admin/${userId}/${action}`, {
    method: 'POST',
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
    },
    body: body ? JSON.stringify(body) : undefined,
  })

  const data = (await response.json()) as BillingActionResponse

  if (!response.ok) {
    throw new Error(data.message ?? 'Request failed.')
  }

  return data
}

function UserBillingAdminActions() {
  const { id, data, setData } = useDocumentInfo()
  const [loadingAction, setLoadingAction] = useState<string | null>(null)
  const [pendingConfirm, setPendingConfirm] = useState<PendingConfirm>(null)
  const [percentOff, setPercentOff] = useState('20')
  const [duration, setDuration] = useState<'forever' | 'years'>('forever')
  const [years, setYears] = useState('1')
  const [generatedCode, setGeneratedCode] = useState<string | null>(null)

  const billing = data?.billing as UserBilling | undefined

  const applyUserUpdate = useCallback(
    (user: BillingActionResponse['user']) => {
      if (!user || !data) {
        return
      }

      setData({
        ...data,
        billing: user.billing,
      })
    },
    [data, setData],
  )

  const runAction = useCallback(
    async (
      actionKey: string,
      action: 'cancel-subscription' | 'unlink-customer' | 'generate-coupon',
      body?: Record<string, unknown>,
    ) => {
      if (!id) {
        return
      }

      setLoadingAction(actionKey)

      try {
        const result = await postBillingAction(String(id), action, body)
        applyUserUpdate(result.user)

        if (result.coupon?.code) {
          setGeneratedCode(result.coupon.code)
          toast.success(`Created promotion code ${result.coupon.code}`)
        } else {
          toast.success('Billing updated.')
        }
      } catch (error) {
        toast.error(error instanceof Error ? error.message : 'Action failed.')
      } finally {
        setLoadingAction(null)
      }
    },
    [applyUserUpdate, id],
  )

  if (!id) {
    return null
  }

  const hasCustomer = Boolean(billing?.stripeCustomerId)
  const hasSubscription = Boolean(
    billing?.stripeSubscriptionId ||
      (billing?.subscriptionStatus &&
        billing.subscriptionStatus !== 'none' &&
        billing.subscriptionStatus !== 'canceled'),
  )

  return (
    <div className="field-type">
      <div className="field-type__wrap">
        <div style={{ display: 'grid', gap: '1rem' }}>
          <div>
            <div className="field-label">Billing admin actions</div>
            <p className="field-description">
              Cancel subscriptions, unlink Stripe customers, or create a promotion code restricted to
              this user.
            </p>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
            <Button
              buttonStyle="secondary"
              disabled={!hasSubscription || loadingAction !== null}
              onClick={() => setPendingConfirm('cancel-period-end')}
            >
              {loadingAction === 'cancel-period-end' ? 'Canceling…' : 'Cancel at period end'}
            </Button>

            <Button
              buttonStyle="secondary"
              disabled={!hasSubscription || loadingAction !== null}
              onClick={() => setPendingConfirm('cancel-immediate')}
            >
              Cancel immediately
            </Button>

            <Button
              buttonStyle="secondary"
              disabled={!hasCustomer || loadingAction !== null}
              onClick={() => setPendingConfirm('unlink-customer')}
            >
              Unlink customer ID
            </Button>
          </div>

          {pendingConfirm === 'cancel-period-end' ? (
            <ConfirmPanel
              cancelLabel="Keep subscription"
              confirmLabel="Cancel at period end"
              description="The subscription stays active until the end of the current billing period, then the account is downgraded to free plan limits."
              disabled={loadingAction !== null}
              onCancel={() => setPendingConfirm(null)}
              onConfirm={() => {
                setPendingConfirm(null)
                void runAction('cancel-period-end', 'cancel-subscription', {
                  immediate: false,
                })
              }}
              title="Cancel subscription at period end?"
            />
          ) : null}

          {pendingConfirm === 'cancel-immediate' ? (
            <ConfirmPanel
              cancelLabel="Keep subscription"
              confirmLabel="Cancel now"
              description="This immediately ends the subscription and downgrades the account to the free plan limits."
              disabled={loadingAction !== null}
              onCancel={() => setPendingConfirm(null)}
              onConfirm={() => {
                setPendingConfirm(null)
                void runAction('cancel-immediate', 'cancel-subscription', {
                  immediate: true,
                })
              }}
              title="Cancel subscription immediately?"
            />
          ) : null}

          {pendingConfirm === 'unlink-customer' ? (
            <ConfirmPanel
              cancelLabel="Keep linked"
              confirmLabel="Unlink customer"
              description="This cancels any active Stripe subscriptions, clears billing fields on this user, and leaves the Stripe customer record intact."
              disabled={loadingAction !== null}
              onCancel={() => setPendingConfirm(null)}
              onConfirm={() => {
                setPendingConfirm(null)
                void runAction('unlink-customer', 'unlink-customer')
              }}
              title="Unlink Stripe customer?"
            />
          ) : null}

          <div style={{ display: 'grid', gap: '0.75rem' }}>
            <div className="field-label">Generate user coupon</div>

            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: 'calc(var(--base) / 2)',
                alignItems: 'flex-start',
              }}
            >
              <TextInput
                label="Percent off"
                onChange={(event: ChangeEvent<HTMLInputElement>) =>
                  setPercentOff(event.target.value)
                }
                path="billing.adminActions.percentOff"
                style={{ flex: '0 1 auto', width: '8rem' }}
                value={percentOff}
              />

              <SelectInput
                isClearable={false}
                label="Duration"
                name="duration"
                onChange={(option) => {
                  const nextValue =
                    option && !Array.isArray(option) && typeof option === 'object' && 'value' in option
                      ? String(option.value)
                      : 'forever'

                  setDuration(nextValue as 'forever' | 'years')
                }}
                options={durationOptions}
                path="billing.adminActions.duration"
                style={{ flex: '0 1 auto', minWidth: '12rem', width: '12rem' }}
                value={duration}
              />

              {duration === 'years' ? (
                <TextInput
                  label="Years"
                  onChange={(event: ChangeEvent<HTMLInputElement>) =>
                    setYears(event.target.value)
                  }
                  path="billing.adminActions.years"
                  style={{ flex: '0 1 auto', width: '8rem' }}
                  value={years}
                />
              ) : null}

              <CouponFieldButton
                disabled={loadingAction !== null}
                onClick={() => {
                  void runAction('generate-coupon', 'generate-coupon', {
                    percentOff: Number(percentOff),
                    duration,
                    years: duration === 'years' ? Number(years) : undefined,
                  })
                }}
              >
                {loadingAction === 'generate-coupon' ? 'Generating…' : 'Generate coupon code'}
              </CouponFieldButton>
            </div>

            {generatedCode ? (
              <Banner type="success">
                <div
                  style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', flexWrap: 'wrap' }}
                >
                  <span>
                    Promotion code <code>{generatedCode}</code>
                    {' '}
                    is restricted to this user&apos;s Stripe customer.
                  </span>
                  <CopyToClipboard value={generatedCode} />
                </div>
              </Banner>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  )
}

export default UserBillingAdminActions
