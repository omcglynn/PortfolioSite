import {defineField, defineType} from 'sanity'
import {CaseIcon} from '@sanity/icons/Case'
import {orderRankField} from '@sanity/orderable-document-list'
import {hiddenField, stringList} from '../objects/shared'

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const month = (d?: string) => (d ? `${MONTHS[Number(d.slice(5, 7)) - 1]} ${d.slice(0, 4)}` : 'Present')

export const job = defineType({
  name: 'job',
  title: 'Job',
  type: 'document',
  icon: CaseIcon,
  fields: [
    defineField({name: 'company', type: 'string', validation: (r) => r.required()}),
    defineField({name: 'role', type: 'string', validation: (r) => r.required()}),
    defineField({name: 'team', type: 'string'}),
    defineField({name: 'start', type: 'date', options: {dateFormat: 'MMM YYYY'}, validation: (r) => r.required()}),
    defineField({name: 'end', type: 'date', options: {dateFormat: 'MMM YYYY'}, description: 'Leave empty if current.'}),
    defineField({name: 'outcome', type: 'string', description: 'Green badge, e.g. "Full-time offer extended".'}),
    defineField({name: 'summary', type: 'text', rows: 2, description: 'One line for timelines.', validation: (r) => r.required()}),
    defineField({...stringList('bullets', 'Bullets'), of: [{type: 'text', rows: 2}]}),
    hiddenField,
    orderRankField({type: 'job', hidden: true}),
  ],
  orderings: [{title: 'Start date, newest first', name: 'startDesc', by: [{field: 'start', direction: 'desc'}]}],
  preview: {
    select: {company: 'company', role: 'role', start: 'start', end: 'end'},
    prepare: ({company, role, start, end}) => ({
      title: `${role} · ${company}`,
      subtitle: `${month(start)} - ${month(end)}`,
    }),
  },
})
