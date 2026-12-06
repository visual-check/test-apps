import {visualCheck} from '../../.storybook/visual-check'
import preview from '../../.storybook/preview'
import {Stack} from '../Stack/Stack'
import Spinner from './Spinner'
import {AriaStatus} from '../live-region'
import classes from './Spinner.features.stories.module.css'

const meta = preview.meta({
  title: 'Components/Spinner/Features',
  component: Spinner,
})

export const Small = meta.story(() => <Spinner size="small" />)

export const Large = meta.story(() => <Spinner size="large" />)

export const SuppressScreenReaderText = meta.story(() => (
  <Stack direction="horizontal" className={classes.SuppressScreenReaderText}>
    <Spinner size="small" srText={null} />
    <AriaStatus>Loading...</AriaStatus>
  </Stack>
))

export const WithDelay = meta.story({
  parameters: {
    ...visualCheck({
      wait: async () => {
        await new Promise(resolve => setTimeout(resolve, 1100))
      },
    }),
  },
  render: () => <Spinner delay="long" />,
})
