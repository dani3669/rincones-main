import { SocialIcon } from 'react-social-icons'
import Container from './container'

export default function Footer() {
  return (
    <footer className="bg-accent-1 border-t border-accent-2">
    {/*  Ezoic - bottom_of_page - bottom_of_page*/}
    <div id="ezoic-pub-ad-placeholder-101"> </div>
    {/* Ezoic - bottom_of_page - bottom_of_page*/}
      <Container>
        <div style={{display: "flex", minHeight: "10rem", paddingTop: "3rem",  justifyContent: "flex-start"}}>
        <div >
          <div style={{display: "flex"}}>
          <h3  style={{ display: "flex", flexWrap: "wrap", paddingRight: "0.5rem", marginRight: "0"}}className="text-4xl">
            Viva México 🇲🇽
          </h3>
          <div style={{display: "flex"}}>
          <SocialIcon style={{ height: 30, width: 30 }} url="https://www.facebook.com/profile.php?id=100087046899240" />
          <div style={{ marginLeft: ".5rem"}}></div>
          <SocialIcon style={{ height: 30, width: 30 }} url="https://www.instagram.com/rinconcito.mexican/" />
          <div style={{marginLeft: ".5rem"}}></div>
          <SocialIcon style={{ height: 30, width: 30 }} url="https://www.pinterest.com.mx/ricnonesmexicanos/" />
          <div style={{marginLeft: ".5rem"}}></div>
          <SocialIcon style={{ height: 30, width: 30 }} url="https://twitter.com/Rincones_Mx" />
          </div>
          </div>
          <h4>{"© 2022 Rincones Mexicanos | Todos los derechos reservados."}</h4></div>
          
        </div>
      </Container>
    </footer>
  )
}
