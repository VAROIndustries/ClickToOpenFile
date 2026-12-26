import type { Register } from 'claude-code'
import { linkPaths } from '../src/linkPaths'

export const register: Register = on => {
  // Terminal only: on a phone or a remote surface the path is not on that device.
  on('ui.render', { component: 'AssistantMessage', surface: 'terminal' }, ($, e, next) =>
    next({ ...e, props: { ...e.props, text: linkPaths(e.props.text) } }),
  )
}
