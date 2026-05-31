import type { CollectionConfig } from 'payload'

import { authenticated } from '@/payload/access/authenticated'
import { isAdmin, isAdminUser } from '@/payload/access/isAdmin'
import canRead from './access/collection/canRead'
import { isValidHttpUrl } from '@/lib/isValidUrl'
import { sanitizeActivityLogForUser } from '@/lib/integration-request-audit'
import {
  createActivityEvent,
  getActivityActorFromUser,
} from '@/lib/integration-request-audit.server'
import canDelete from './access/collection/canDelete'
import canReadCreatedBy from './access/field/canReadCreatedBy'
import type { User } from '@/payload/payload-types'

export const ConnectionRequests: CollectionConfig = {
  slug: 'connectionRequests',
  access: {
    create: authenticated,
    delete: canDelete,
    read: canRead,
    update: isAdmin,
  },
  admin: {
    defaultColumns: ['connectionName', 'status'],
    useAsTitle: 'connectionName',
    group: 'Admin Collections',
  },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Details',
          fields: [
            {
              name: 'connectionName',
              type: 'text',
              required: true,
            },
            {
              name: 'siteUrl',
              type: 'text',
              required: true,
              validate: (value: string | undefined | null) =>
                value && isValidHttpUrl(value) ? true : 'URL must be valid.',
            },
            {
              name: 'requestDescription',
              type: 'textarea',
              required: true,
            },
            {
              name: 'status',
              type: 'select',
              options: [
                { label: 'Pending', value: 'pending' },
                { label: 'Assigned', value: 'assigned' },
                { label: 'Implemented', value: 'implemented' },
                { label: 'Rejected', value: 'rejected' },
              ],
              defaultValue: 'pending',
              required: true,
            },
            {
              name: 'statusMessage',
              type: 'textarea',
              admin: {
                description:
                  'Message shown to the user when updating status (e.g. reason for rejection)',
              },
            },
            {
              name: 'createdBy',
              type: 'relationship',
              relationTo: 'users',
              access: {
                read: canReadCreatedBy,
              },
              admin: {
                description: 'This will be set automatically when this document is created',
              },
            },
          ],
        },
        {
          label: 'Activity log',
          fields: [
            {
              name: 'activityLog',
              type: 'json',
              access: {
                create: () => false,
                update: () => false,
              },
              admin: {
                readOnly: true,
                description: 'Auto-populated audit trail for the request timeline',
              },
            },
          ],
        },
      ],
    },
  ],
  timestamps: true,
  hooks: {
    afterRead: [
      ({ doc, req }) => {
        if (!doc || isAdminUser(req.user as User | undefined)) {
          return doc
        }

        if (Array.isArray(doc.activityLog)) {
          doc.activityLog = sanitizeActivityLogForUser(doc.activityLog)
        }

        return doc
      },
    ],
    beforeChange: [
      ({ req, operation, data, originalDoc }) => {
        const activityLog = Array.isArray(originalDoc?.activityLog)
          ? [...originalDoc.activityLog]
          : []

        if (req.user) {
          const actor = getActivityActorFromUser(req.user as User)

          if (operation === 'create') {
            data.createdBy = req.user.id
            activityLog.push(
              createActivityEvent({
                ...actor,
                action: 'request_submitted',
                summary: `submitted integration request for "${data.connectionName}"`,
                status: 'success',
                details: {
                  requestDescription: data.requestDescription,
                  siteUrl: data.siteUrl,
                },
              }),
            )
          }

          if (operation === 'update' && originalDoc) {
            const statusLabels: Record<string, string> = {
              pending: 'Pending',
              assigned: 'Assigned',
              implemented: 'Implemented',
              rejected: 'Rejected',
            }
            const statusChanged = data.status !== originalDoc.status
            const nextStatusMessage =
              data.statusMessage !== undefined ? data.statusMessage : originalDoc.statusMessage
            const statusMessageChanged =
              (nextStatusMessage ?? null) !== (originalDoc.statusMessage ?? null)

            if (statusChanged) {
              const newStatus = data.status ?? originalDoc.status

              activityLog.push(
                createActivityEvent({
                  ...actor,
                  action: 'status_changed',
                  summary: `changed status to ${(statusLabels[newStatus] ?? newStatus).toLowerCase()}`,
                  status: newStatus === 'rejected' ? 'warning' : 'success',
                  details: {
                    previousStatus: originalDoc.status,
                    newStatus,
                    statusMessage: nextStatusMessage ?? undefined,
                  },
                }),
              )
            } else if (statusMessageChanged) {
              activityLog.push(
                createActivityEvent({
                  ...actor,
                  action: 'status_message_updated',
                  summary: 'updated the status message',
                  status: 'success',
                  details: {
                    previousStatusMessage: originalDoc.statusMessage ?? undefined,
                    statusMessage: nextStatusMessage ?? undefined,
                  },
                }),
              )
            }
          }
        }

        if (activityLog.length > 0) {
          data.activityLog = activityLog
        }

        return data
      },
    ],
    afterChange: [
      async ({ doc, operation, previousDoc }) => {
        if (operation === 'create') {
          // TODO: send email to admin — new integration request {doc.connectionName}
          return
        }
        if (operation === 'update' && previousDoc?.status !== doc.status) {
          if (doc.status === 'implemented' || doc.status === 'rejected') {
            // TODO: send email to user (doc.createdBy) with status + doc.statusMessage
          }
        }
      },
    ],
  },
}
