import { extensions } from './extensions'

export const sitePaths = [
  '/',
  '/features',
  '/modules',
  '/guide',
  '/compatibility',
  '/developers',
  '/updates',
  '/privacy',
  '/consent',
  ...extensions.map(({ slug }) => '/modules/' + slug),
]
