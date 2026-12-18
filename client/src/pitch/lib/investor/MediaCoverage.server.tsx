import award from '@/pitch/assets/Field/press.jpg';

const lead = [
  ['IIT Mandi Catalyst', 'https://www.iitmandicatalyst.in/blogs.html'],
  ['The Tribune', 'https://www.tribuneindia.com/news/himachal/kritika-secures-second-position-in-iit-mandis-himalayan-startup-trek/'],
  ['The Newz Radar', 'https://thenewzradar.com/top-five/pinetastic-job-mandis-kritika-sharma-wins-second-place-in-himalayan-startup-trek-hosted-by-iit-catalyst/'],
  ['HillsPost', 'https://hillspost.com/%E0%A4%AE%E0%A4%82%E0%A4%A1%E0%A5%80-%E0%A4%95%E0%A5%80-%E0%A4%95%E0%A5%83%E0%A4%A4%E0%A4%BF%E0%A4%95%E0%A4%BE-%E0%A4%B6%E0%A4%B0%E0%A5%8D%E0%A4%AE%E0%A4%BE-%E0%A4%95%E0%A5%87-%E0%A4%AA%E0%A4%BE/44220/'],
] as const;

const stories = [
  {
    title: 'C-CAMP lists Eco Thrive among NIDHI PRAYAS awardees',
    links: [['C-CAMP Bengaluru', 'https://www.ccamp.res.in/seed-funding-nidhi-prayas']],
  },
  {
    title: 'HPU partnership and support from CSK HPKV, Palampur',
    links: [
      ['The Tribune', 'https://www.tribuneindia.com/news/himachal/himachal-pradesh-university-signs-mou-to-promote-green-tech/amp'],
      ['The News Himachal', 'https://thenewshimachal.com/2026/06/hp-university-partners-with-alumni-founded-startup-to-convert-pine-needles-into-sustainable-products/'],
      ['Divya Himachal', 'https://m.dailyhunt.in/news/india/hindi/divya%2Bhimachal-epaper-dyhmch/echapiyu%2Baur%2Biko%2Bthraiv%2Bke%2Bbich%2Bemaoyu%2Bdivya%2Bhimachal-newsid-n716478539'],
    ],
  },
  {
    title: 'Pinetastic products at the Chandigarh Half Marathon',
    links: [
      ['Chandigarh Today', 'https://chandigarhtoday.org/?p=80229'],
      ['Divya Himachal', 'https://www.divyahimachal.com/2026/11/over-500-runners-showcased-their-mettle-at-the-chandigarh-half-marathon/'],
      ['Asar Newz', 'https://asarnewz.com/?p=66203'],
    ],
  },
  {
    title: 'NIT Hamirpur backs Dr. Kritika Sharma’s ethanol research',
    links: [
      ['The News Himachal', 'https://thenewshimachal.com/2026/07/himachal-researcher-develops-innovative-ethanol-production-method-using-agricultural-and-forest-waste/'],
      ['Amar Ujala', 'https://www.amarujala.com/amp/himachal-pradesh/hamirpur-hp/mandi-researcher-kritika-sharma-ethanol-from-fruit-vegetable-forest-waste-2026-07-29'],
      ['Amar Ujala video', 'https://www.amarujala.com/video/himachal-pradesh/hamirpur-hp/video-mandi-researcher-kritika-sharma-developed-ethanol-from-fruit-vegetable-forest-waste-2026-07-29?src=top-subnav'],
    ],
  },
  {
    title: 'Eco Thrive supports the Shimla–Mashobra Marathon',
    links: [['HimbuMail', 'https://himbumail.com/shimla-mashobra-marathon']],
  },
  {
    title: 'CM Sukhvinder Singh Sukhu presents Kritika Sharma with the 2023 Enviro-Ideation award',
    links: [['Himachal Tonite', 'https://himachaltonite.com/himachal/enviro-ideation-hackathon-2023-jawahar-lal-nehru-govt-engineering-college-sundernagar-won-1lakh/']],
  },
] as const;

function Sources({ links }: { links: readonly (readonly [string, string])[] }) {
  return <div className="press-links">{links.map(([outlet, url]) => (
    <a key={url} href={url} target="_blank" rel="noopener noreferrer">{outlet} &#8599;</a>
  ))}</div>;
}

export default function MediaCoverage() {
  return (
    <section className="seed-page seed-press">
      <header>Media Coverage</header>
      <h2>Pinetastic <em>in the News</em></h2>
      <div className="press-layout">
        <div className="press-feature">
          <img src={award} alt="Himalayan Startup Trek award presentation at IIT Mandi" />
          <h3>Second place in IIT Mandi’s Build for the Himalayas challenge</h3>
          <p>Dr. Kritika Sharma accepted the prize at Himalayan Startup Trek 2024, where Gokul Butail was chief guest.</p>
          <Sources links={lead} />
        </div>
        <div className="press-stories">
          {stories.map(story => (
            <div key={story.title}>
              <h3>{story.title}</h3>
              <Sources links={story.links} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
