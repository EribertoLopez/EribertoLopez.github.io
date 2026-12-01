import Redirect from '../../components/Redirect'

// /contact was an "under construction" page. Contact lives on the landing (Save contact, Email, LinkedIn, GitHub).
export default function ContactRedirect() {
  return <Redirect to="/" />
}
