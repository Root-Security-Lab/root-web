import common from './common.json'
import navigation from './navigation.json'
import home from './home.json'
import about from './about.json'
import tech from './tech.json'
import awards from './awards.json'
import activities from './activities.json'
import team from './team.json'
import charter from './charter.json'
import join from './join.json'
import links from './links.json'
import seo from './seo.json'
import pelican from './pelican.json'
import feeds from './feeds.json'
import form from './form.json'

export const siteData = {
  ...common.content,
  ...navigation.content,
  ...home.content,
  ...about.content,
  ...tech.content,
  ...awards.content,
  ...activities.content,
  ...team.content,
  ...charter.content,
  ...join.content,
  ...links.content,
}

export const copy = {
  ...common.ui,
  ...navigation.ui,
  ...home.ui,
  ...about.ui,
  ...tech.ui,
  ...awards.ui,
  ...activities.ui,
  ...team.ui,
  ...charter.ui,
  ...join.ui,
  ...links.ui,
  ...seo.ui,
  ...pelican.ui,
  ...feeds.ui,
  ...form.ui,
}
