import {bindMembershipOffer} from './membership-offer.mjs';
if(typeof document!=='undefined'){
 bindMembershipOffer();
 if(!document.querySelector('link[data-membership-offer-css]')){const link=document.createElement('link');link.rel='stylesheet';link.href='/membership-offer.css';link.dataset.membershipOfferCss='';document.head.append(link);}
}
