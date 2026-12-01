import Redirect from '../../components/Redirect'

// /mscs was an "under construction" page about the Georgia Tech MS in Computer Science; education lives on the résumé.
export default function MscsRedirect() {
  return <Redirect to="/resume" />
}
