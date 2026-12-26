import { extensions } from './extensions'

export const sitePaths = [
  '/',
  '/features',
  '/modules',
  '/guide',
  '/compatibility',
  '/developers',
  '/updates',
  ...extensions.map(({ slug }) => '/modules/' + slug),
]
