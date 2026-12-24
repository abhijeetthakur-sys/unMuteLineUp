/* =====================================================================
   unMute data: every edition and every artist.
   The homepage, Artists page, artist pages and edition pages are all
   built from this one file. To add a show or an artist, edit here only.

   Sources: The Stage + unMute newsletters (Hyderabad, Mumbai episode pages),
   lineup pages (Kolkata), Talent Dashboard (Bangalore, Mumbai 2025, Chennai: to confirm).

   After a show (all optional; dates are 'YYYY-MM-DD', India time). The site updates itself on each date.
     On each artist:
       out: '2027-01-02'   the day their full performance goes up on YouTube. Until then the video stays hidden.
       posts: [            their Instagram and YouTube posts. Each appears on their page from its date.
         { type: 'practice',    date: '2026-12-24', url: 'https://www.instagram.com/reel/...' },
         { type: 'intro',       date: '2026-12-26', url: '...' },   the photo + bio/quote carousel
         { type: 'cut',         date: '2026-12-29', url: '...' },   the performance cut
         { type: 'photos',      date: '2027-01-03', url: '...' },   photo carousel from the night
         { type: 'testimonial', date: '2027-01-05', url: '...' }
         { type: 'story',       date: '2026-11-18', url: 'https://artium-newsletters.vercel.app/...' }   their newsletter on The Stage
       ]                   url can be an Instagram link, a YouTube link or a YouTube id.
                           Add img: '<photo>' to a post to choose its picture (Instagram gives none to
                           fetch, so otherwise the artist's own photo is used).
     On the edition, for posts about the whole city:
       posts: [ { type: 'teaser', ... }, { type: 'reveal', ... }, { type: 'closing', ... } ]
   While a city has something new from the last 14 days it counts as live: the homepage leads with it,
   and every page shows a small "New from unMute <city>" card when it opens.
   Check it on any date by adding ?preview=2027-01-02 to a page's address.

   Edition ids are city-year, e.g. 'kolkata-2027'. They make the form links (artiumunmute.vercel.app/form/kolkata-2027).
   If a city has two shows in one year, add the month to the newer one: 'mumbai-2027-oct'.

   Seasons: Season 01 ran Bangalore 2025 to London 2026. Season 02 started with Mumbai, December 2026.
   Set season: 2 (3, ...) on an edition; without it an edition is Season 01. The site shows it as 'Mumbai S02'.
   Episodes: when a performance video goes out, set episode: 1, 2, 3 ... on the artist (not ep, which is their newsletter page), counting on across the season
   (not per city). Videos then carry the label 'E01 | Mumbai S02'.

   Photos:
     'cl:<version/path>'    an image in Artium's Cloudinary, cropped to the face automatically
     'clw:<version/path>'   an image in Cloudinary, cropped to the most interesting area (groups, duos)
     'yt:<videoId>:<n>'     frame n (1-3) of a YouTube video
     'https://...'          any full image URL, used as-is
   Optional ' @<x>%' after a photo shifts the crop sideways, e.g. 'yt:abc:1 @38%'
   ===================================================================== */
window.UNMUTE = {

  editions: [
    { id: 'bangalore-2025', n: 1, city: 'Bangalore', date: '2025-10-04', venue: 'The Stage, Indiranagar',
      note: 'The first edition of unMute.' },
    { id: 'mumbai-2025', n: 2, city: 'Mumbai', date: '2025-12-11', venue: 'The Artium Stage',
      note: 'Learners and teachers, plus a duet from two members of Artium’s team.' },
    { id: 'chennai-2026', n: 3, city: 'Chennai', date: '2026-02-19', venue: '',
      note: 'Seven performers, from a Carnatic kriti to The Climb.' },
    { id: 'hyderabad-2026', n: 4, city: 'Hyderabad', date: '2026-05-28', venue: 'Ameyaa Social',
      group: 'clw:v1780150465/WhatsApp_Image_2026-05-29_at_3.48.13_PM_dlcpas.jpg',
      note: 'Seven performers at Ameyaa Social. Carnatic classical, and Hindi and Telugu film songs, from learners and teachers.' },
    { id: 'london-2026', n: 5, city: 'London', date: '2026-07-25', venue: 'CoLabs, OPEN Southall',
      note: 'The first edition outside India, held at CoLabs in Southall.' },
    { id: 'mumbai-2026', n: 6, season: 2, city: 'Mumbai', date: '2026-12-16', venue: 'The Artium Stage', count: 9,
      page: 'mumbai/dec-2026/', postcard: 'cl:v1794481164/unMute_Postcard_Mumbai_hl37xm.png',
      postcardCrop: 'c_crop,x_44,y_42,w_1652,h_1150',
      note: 'Nine performers.' },
    { id: 'kolkata-2027', n: 7, season: 2, city: 'Kolkata', date: '2027-01-22', venue: '', count: 10,
      page: 'kolkata/jan-2027/', postcard: 'cl:v1794481163/unMute_Postcard_Kolkata-2_llrej4.png',
      postcardCrop: 'c_crop,x_40,y_40,w_1666,h_1158',
      note: 'Ten performers, including three Bengali songs produced for the evening.' },
    { id: 'bangalore-2027', n: 8, season: 2, city: 'Bangalore', date: '2027-02-15', dateLabel: 'February 2027', tba: true, venue: '',
      note: '' }
  ],

  artists: [
    /* ---- Hyderabad, 28 May 2026 (source: unMute Hyderabad newsletter + episode pages) ---- */
    { slug: 'bhavya-tumuluru', name: 'Bhavya Tumuluru', ed: 'hyderabad-2026', role: 'Artium teacher', does: 'Carnatic classical',
      teacher: 'Lalitha ji and Haripriya ji (Hyderabad Sisters)',
      with: 'Kolipaka Veeraswamy on mridangam, Koundinya Pannala on violin',
      line: 'Carnatic vocalist and Artium teacher',
      photos: ['cl:v1791348626/Screenshot_2026-10-07_at_10.10.38_AM_f5glux.png', 'clw:v1791348629/Screenshot_2026-10-07_at_10.10.00_AM_r21uxz.png'],
      songs: ['Bhavayami Padumente'], video: 'g1H9p6Kkmzc', ep: 'unmute-hyderabad-bt',
      quote: 'Finishing this challenging classical piece at the end of my performance gave me a sense of satisfaction and made me feel like a complete musician.',
      bio: 'Bhavya sang Bhavayami Padumente, the Ragamalika from the Malayalam film Meghatheertham, moving through Pantuvarali, Mohana and Suddha Dhanyasi. Her great-grandfather was the Padma Bhushan Carnatic vocalist Dr. Sripada Pinakapani.' },
    { slug: 'pt-gayathri', name: 'P.T. Gayathri', ed: 'hyderabad-2026', role: 'Host, performer and Artium teacher', does: 'Telugu film music and Carnatic classical',
      with: 'Kolipaka Veeraswamy on mridangam, Koundinya Pannala on violin',
      line: 'Vocalist, Artium teacher and host of unMute Hyderabad',
      photos: ['cl:v1786691986/Screenshot_2026-08-13_at_6.48.51_PM_qc39u4.jpg', 'yt:IDqxB9fVExY:1 @46%'],
      songs: ['Brindavani Thillana', 'Alanai Neekai'], video: 'IDqxB9fVExY', ep: 'unmute-hyderabad-ep01-gayathript',
      quote: 'I imagine a peacock, I imagine Lord Krishna. And the raga itself is Vrindavani.',
      bio: 'Gayathri hosted the Hyderabad night and performed in it. Her Thillana in raga Brindavani, composed by Mangalampalli Balamuralikrishna, was the first unMute Hyderabad episode on YouTube.' },
    { slug: 'chinmayee-madha', name: 'Chinmayee Madha', ed: 'hyderabad-2026', does: 'Telugu film music',
      line: 'Vocalist and Artium learner',
      photos: ['cl:v1787388115/Screenshot_2026-08-22_at_2.07.18_PM_qrszow.jpg', 'cl:v1787388056/Screenshot_2026-08-22_at_2.08.24_PM_iskybj.jpg'],
      songs: ['Mayya Mayya'], video: 'k4Xt-O6ePys', ep: 'unmute-hyderabad-ep02-chinmayeem',
      quote: 'The venue and the song started to have a conversation with me.',
      bio: 'An A.R. Rahman fan, Chinmayee brought Mayya Mayya to the stage in Telugu, over an arrangement she had never sung before. The song opens with no music at all, just a voice in the open, so she spent the seconds before it humming quietly to find her note.' },
    { slug: 'akshita-pola', name: 'Akshita Pola', ed: 'hyderabad-2026', does: 'Carnatic classical',
      with: 'Koundinya Pannala on violin, Kolipaka Veeraswamy on mridangam',
      line: 'Carnatic vocalist and Artium learner',
      photos: ['cl:v1787978684/Screenshot_2026-08-29_at_9.45.38_AM_bxbgqk.jpg', 'cl:v1787978684/Akshita_Pola_jgxsyc.png'],
      songs: ['Govardhana Giridhara'], video: 'R2puVY3V-ZQ', ep: 'unmute-hyderabad-ep03-akshitap',
      quote: 'Most people enjoy other genres, as it is soothing and melodious to listen. I want to show them the power of Carnatic music.',
      bio: 'Her teacher told her to perform like a maestro, not like a student. So she did, and then dedicated the song to her.' },
    { slug: 'inaya-sharma', name: 'Inaya Sharma', ed: 'hyderabad-2026', does: 'Hindi film music', teacher: 'Abhishek Marotkar and Smriti Minocha',
      line: 'Vocalist and Artium learner',
      photos: ['cl:v1789020696/Screenshot_2026-09-10_at_11.40.30_AM_hxu07t.heic', 'cl:v1789020696/Screenshot_2026-09-10_at_11.36.40_AM_rycbz5.heic'],
      songs: ['Ye Ishq Hai'], video: 'xJ1EzqtsKFw', ep: 'unmute-hyderabad-ep04-inayas',
      quote: 'A song looks very easy, but if you dive deep into the song, then you will know that the song is hard.',
      bio: 'One voice, one microphone, and a 2007 film song rebuilt into something closer to rock. She walked on thinking “those who keep trying never truly fail.” She walked off looking for her parents’ faces.' },
    { slug: 'anvitha-gantasala', name: 'Anvitha Gantasala', ed: 'hyderabad-2026', does: 'Telugu film music',
      line: 'Vocalist and Artium learner',
      photos: ['yt:mA_tKjFTiiQ:1 @36%', 'yt:mA_tKjFTiiQ:2 @38%'],
      songs: ['Shakkalaka Baby'], video: 'mA_tKjFTiiQ', ep: 'unmute-hyderabad-ag',
      quote: 'It feels like a western song and a rap song at once. I just tried to own it, and stay in full josh.',
      bio: 'Anvitha took on A.R. Rahman’s Shakkalaka Baby, a song that swings between a pop hook and rap verses.' },
    { slug: 'alyna-shaikh', name: 'Alyna Shaikh', ed: 'hyderabad-2026', does: 'Hindi film music', teacher: 'Debadrita',
      line: 'Vocalist and Artium learner',
      photos: ['cl:v1790576936/Screenshot_2026-09-28_at_11.21.34_AM_axrq8c.png', 'cl:v1790576935/Screenshot_2026-09-28_at_11.20.49_AM_ifpcmc.png'],
      songs: ['Ghodey Pe Sawaar'], video: '825f7Nn2DFk', ep: 'unmute-hyderabad-as',
      quote: 'The unMute version gave me the freedom to express the emotions in my own way.',
      bio: 'Alyna sang Ghodey Pe Sawaar from Qala, written by Amit Trivedi and Amitabh Bhattacharya. Right before she began, she thought of her teacher, Debadrita, and gave herself one instruction: enjoy it.' },

    /* ---- Mumbai, Dec 2025 (names and videos from Artium's YouTube channel) ---- */
    { slug: 'abhijeet-thakur', name: 'Abhijeet Thakur', ed: 'mumbai-2025', role: 'Head of Talent Development & Originals, Artium', line: 'Head of Talent Development & Originals, Artium Academy',
      photos: ['clw:v1778843633/AT_SJ_tzpz1n.jpg'], vids: [{ id: '700HvOcGf-4', song: 'Tum Ho x Khaabon Ke Parindey', with: 'Shrey Jadav' }], ep: 'unmute-mum-at&sj',
      quote: 'We weren’t going to put this out. It was just for the room. But some things are too good to stay inside a room.',
      bio: 'A bossa nova reinterpretation of Tum Ho leading into Khaabon Ke Parindey. The team tried it with learners first, it never quite clicked, so two people who work at Artium every day, one on talent and one on content, got up and did it themselves.' },
    { slug: 'shrey-jadav', name: 'Shrey Jadav', ed: 'mumbai-2025', role: 'GM, Content and Social Media, Artium', line: 'GM, Content and Social Media, Artium Academy',
      photos: ['clw:v1778843633/AT_SJ_tzpz1n.jpg'], vids: [{ id: '700HvOcGf-4', song: 'Tum Ho x Khaabon Ke Parindey', with: 'Abhijeet Thakur' }], ep: 'unmute-mum-at&sj',
      quote: 'We weren’t going to put this out. It was just for the room. But some things are too good to stay inside a room.' },
    { slug: 'hridaya-dande', name: 'Hridaya Dande', ed: 'mumbai-2025', photos: ['yt:U7FDQc14Vgw:2 @40%', 'yt:U7FDQc14Vgw:0 @28%'],
      vids: [{ id: 'U7FDQc14Vgw', song: 'Thode Badmash' }, { id: 'Ut2d6kSqAFA', song: 'Badal Pe Paon Hai', with: 'Prissha Cholera' }] },
    { slug: 'prissha-cholera', name: 'Prissha Cholera', ed: 'mumbai-2025', photos: ['yt:0IJtc5Ji9iM:2 @45%', 'yt:0IJtc5Ji9iM:0 @0%'],
      vids: [{ id: '0IJtc5Ji9iM', song: 'Jiya Re' }, { id: 'Ut2d6kSqAFA', song: 'Badal Pe Paon Hai', with: 'Hridaya Dande' }] },
    { slug: 'neev-kanani', name: 'Neev Kanani', ed: 'mumbai-2025', photos: ['yt:OgKnGj5L5Fo:0 @17%'], vids: [{ id: 'OgKnGj5L5Fo', song: 'Mere Naam Tu' }] },
    { slug: 'abhishek-marotkar', name: 'Abhishek Marotkar', ed: 'mumbai-2025', role: 'Artium teacher', photos: ['yt:S0VNwOoyYZ0:0 @14%'],
      vids: [{ id: 'S0VNwOoyYZ0', song: 'Khel Mandala' }, { id: 'vcypATSglXY', song: 'Chappa Chappa', with: 'Jaydeep' }] },
    { slug: 'jaydeep', name: 'Jaydeep Bagwadkar', ed: 'mumbai-2025', role: 'Head of Performance, Artium Academy', photos: ['yt:vcypATSglXY:0 @0%'],
      vids: [{ id: 'vcypATSglXY', song: 'Chappa Chappa', with: 'Abhishek Marotkar' }] },
    { slug: 'sudhanshu-shome', name: 'Sudhanshu Shome', ed: 'mumbai-2025', role: 'Artium teacher', photos: ['yt:981RlPuL39U:2 @54%', 'yt:981RlPuL39U:0 @14%'], vids: [{ id: '981RlPuL39U', song: 'Zamaana Lage' }] },
    { slug: 'shalini-bairagi', name: 'Shalini Bairagi', ed: 'mumbai-2025', role: 'Artium teacher', photos: ['yt:E469HHvNbeM:0 @5%'], vids: [{ id: 'E469HHvNbeM', song: 'Salona Sa Sajan' }] },
    { slug: 'lekhashree-rajashekhar', name: 'Lekhashree Rajashekhar', ed: 'mumbai-2025', photos: ['yt:EUxpadZYVNI:0 @10%'], vids: [{ id: 'EUxpadZYVNI', song: 'Skyfall' }] },

    /* ---- Bangalore, Oct 2025 (names and videos from Artium's YouTube channel) ---- */
    { slug: 'aradhya-rao', name: 'Aradhya Rao', ed: 'bangalore-2025', does: 'Hindustani classical', photos: ['yt:J4BMC6lsPdg:1 @54%', 'yt:J4BMC6lsPdg:2 @54%'],
      vids: [{ id: 'J4BMC6lsPdg', song: 'Kabhi Neem Neem' }, { id: 'T6PudGH1yp4', song: 'Kehna Hi Kya x Pardesiya', with: 'Rohit Sundar' }, { id: 'ia_pp2HnSZU', song: 'Bahara x Khabar Nahi', with: 'Rohit Sundar' }] },
    { slug: 'rohit-sundar', name: 'Rohit Sundar', ed: 'bangalore-2025', photos: ['yt:8YY47vMI1GQ:3 @54%', 'yt:8YY47vMI1GQ:2 @40%'],
      vids: [{ id: '8YY47vMI1GQ', song: 'Bolna' }, { id: 'T6PudGH1yp4', song: 'Kehna Hi Kya x Pardesiya', with: 'Aradhya Rao' }, { id: 'ia_pp2HnSZU', song: 'Bahara x Khabar Nahi', with: 'Aradhya Rao' }] },
    { slug: 'sparsh-singhal', name: 'Sparsh Singhal', ed: 'bangalore-2025', photos: ['yt:Gprj7NRsib0:2 @37%'],
      vids: [{ id: 'Gprj7NRsib0', song: 'O Rangrez' }, { id: 'BrbQJYvKyhQ', song: 'Moh Moh Ke Dhaage x Agar Tum Saath Ho', with: 'Ananya S G' }] },
    { slug: 'ananya-s-g', name: 'Ananya S G', ed: 'bangalore-2025', photos: ['yt:9xBfhGA2F2I:1 @65%', 'yt:9xBfhGA2F2I:2 @50%'],
      vids: [{ id: '9xBfhGA2F2I', song: 'Gilehriyaan' }, { id: 'BrbQJYvKyhQ', song: 'Moh Moh Ke Dhaage x Agar Tum Saath Ho', with: 'Sparsh Singhal' }] },
    { slug: 'tejashree-kulkarni', name: 'Tejashree Kulkarni', ed: 'bangalore-2025', role: 'Artium teacher', photos: ['yt:1Kjr7pRAonA:2 @40%', 'yt:1Kjr7pRAonA:3 @72%'],
      vids: [{ id: '1Kjr7pRAonA', song: 'Aaj Jaane Ki Zid Na Karo' }] },

    /* ---- Chennai, Feb 2026 (names and videos from Artium's YouTube channel) ---- */
    { slug: 'prashanthine-saravanan', name: 'Prashanthine Saravanan', ed: 'chennai-2026', does: 'Carnatic classical', role: 'Artium teacher', line: 'Carnatic vocalist and Artium teacher',
      photos: ['yt:T0EbAplp7ow:0 @0%'], vids: [{ id: 'T0EbAplp7ow', song: 'E Taavunaraa' }] },
    { slug: 'ahana-balaji', name: 'Ahana Balaji', ed: 'chennai-2026', photos: ['yt:h0yPQL2i3NE:1 @28%', 'yt:h0yPQL2i3NE:0 @0%'], vids: [{ id: 'h0yPQL2i3NE', song: 'Snehidhane' }] },
    { slug: 'aairah-singh', name: 'Aairah Singh', ed: 'chennai-2026', photos: ['yt:zfrRiUW48uY:0 @5%'], vids: [{ id: 'zfrRiUW48uY', song: 'The Climb' }] },
    { slug: 'ridhudev', name: 'Ridhudev', ed: 'chennai-2026', photos: ['yt:wZyXwiZFTxs:1 @17%', 'yt:wZyXwiZFTxs:0 @10%'], vids: [{ id: 'wZyXwiZFTxs', song: 'Kannukkulla' }] },
    { slug: 'vinisha-vinoth', name: 'Vinisha Vinoth', ed: 'chennai-2026', photos: ['yt:-E7BeS3biTk:2 @40%', 'yt:-E7BeS3biTk:1 @23%'], vids: [{ id: '-E7BeS3biTk', song: 'Yaarumilla' }] },
    { slug: 'swarthamikaa', name: 'Swarthamikaa', ed: 'chennai-2026', photos: ['yt:qWxe53KyZzc:2 @54%', 'yt:qWxe53KyZzc:1 @50%'], vids: [{ id: 'qWxe53KyZzc', song: 'Malargal Kaettaen' }] },
    { slug: 'emilin', name: 'Emilin', ed: 'chennai-2026', photos: ['yt:YDMLSihoY3s:1 @46%', 'yt:YDMLSihoY3s:0 @5%'], vids: [{ id: 'YDMLSihoY3s', song: 'Ammadi Ammadi' }] },

    /* ---- London, 25 Jul 2026 (from Abhijeet; newsletters to follow) ---- */
    { slug: 'thanika-varunkumar', name: 'Thanika Varunkumar', ed: 'london-2026', does: 'Carnatic classical', line: 'Carnatic vocalist and Artium learner',
      photos: ['yt:cHwaOTW3W_s:2 @46%', 'yt:cHwaOTW3W_s:0 @36%'], vids: [{ id: 'cHwaOTW3W_s', song: 'Mooladhara Moorthy' }], ep: 'unmute-london-tv',
      quote: 'In rehearsal I was stuck worrying about the audience and voice glitches. On stage I remembered, the goal isn’t perfection.',
      bio: 'Thanika sang Mooladhara Moorthy, a kriti to Lord Ganesha. On stage, she said, the mridangam felt like a heartbeat.',
      posts: [{ type: 'story', date: '2026-11-18', url: 'https://artium-newsletters.vercel.app/unmute-london-tv' }] },
    { slug: 'preksha-mathur', name: 'Preksha Mathur', ed: 'london-2026', line: 'Vocalist and Artium learner',
      photos: ['yt:Bg0IC9r5qiE:2 @65%', 'yt:Bg0IC9r5qiE:1 @72%'], vids: [{ id: 'Bg0IC9r5qiE', song: 'Aage Bhi Jaane Na Tu' }], ep: 'unmute-london-pm',
      posts: [{ type: 'story', date: '2026-11-18', url: 'https://artium-newsletters.vercel.app/unmute-london-pm' }] },
    { slug: 'sudheesh-kakkunath', name: 'Sudheesh Kakkunath', ed: 'london-2026', line: 'Vocalist and Artium learner',
      photos: ['yt:rv0HpfKsSoE:2 @60%', 'yt:rv0HpfKsSoE:0 @32%'], vids: [{ id: 'rv0HpfKsSoE', song: 'Tu Jo Mila' }], ep: 'unmute-london-sk',
      posts: [{ type: 'story', date: '2026-12-21', url: 'https://artium-newsletters.vercel.app/unmute-london-sk' }] },
    { slug: 'minnu-elsa-varghese', name: 'Minnu Elsa Varghese', ed: 'london-2026', line: 'Vocalist and Artium learner',
      photos: ['yt:6mXIgY4jVTg:2 @50%', 'yt:6mXIgY4jVTg:1 @42%'], vids: [{ id: '6mXIgY4jVTg', song: 'Chahun Main Ya Naa' }], ep: 'unmute-london-mv',
      posts: [{ type: 'story', date: '2026-12-24', url: 'https://artium-newsletters.vercel.app/unmute-london-mv' }] },
    { slug: 'rajat-nigam', name: 'Rajat Nigam', ed: 'london-2026', line: 'Artium learner' },

    // Mumbai, December 2026: nine performers. Text from their performer forms (Rachel's to come), songs from the music production tracker
    { slug: 'radnyee-marotkar', name: 'Radnyee Marotkar', ed: 'mumbai-2026', line: 'Vocalist and Artium learner', teacher: 'Abhishek Marotkar',
      songs: ['Haan Ke Haan'],
      quote: 'When I sing, I enjoy every moment of music.',
      bio: 'Radnyee is seven, from Thane, and has been singing since she was four. At unMute Mumbai she sang Haan Ke Haan from Maharaj. Her father and teacher, Abhishek Marotkar, sang at unMute Mumbai a year earlier.',
      story: {
        "hook": "Three weeks of practice, one tricky stretch of humming, and her teacher, who is also her father, in the audience.",
        "facts": [
          [
            "From",
            "Thane"
          ],
          [
            "Singing since",
            "Age 4"
          ],
          [
            "With Artium since",
            "2025"
          ],
          [
            "Prepared for",
            "Three weeks"
          ]
        ],
        "meaning": "A very melodious song. Radnyee practised with the practice studio in the Artium app.",
        "hardest": "The humming.",
        "teacherSaid": "“Practise every day, listen to the song every day, and don’t sing along while you listen.”",
        "before": "Excited.",
        "moment": "Being on the stage and singing.",
        "came": "Her mother and father. Her father is also her teacher.",
        "said": "Very nice performance.",
        "origin": "Her father is a working musician, so music was all around her, and she chose it too. Joining Artium made her a serious learner.",
        "first": "Zindagi Ke Safar Mein Guzar Jaate Hain, still her favourite: “very melodious”.",
        "milestones": [
          "Two commercial recordings, in 2025 and 2026",
          "Live music shows in 2026",
          "Winner of a school singing competition, 2025"
        ],
        "listens": [
          "Kishore Kumar",
          "Shreya Ghoshal",
          "Sonu Nigam",
          "Sunidhi Chauhan"
        ],
        "offstage": "Drawing and dancing.",
        "advice": "Don’t be nervous.",
        "family": {
          "text": "It was a blissful moment, watching Radnyee perform on unMute’s stage.",
          "by": "Dhanashree, her mother"
        },
        "thanks": "Artium Academy and Ashish Joshi sir, team unMute, Abhijeet Thakur sir, Jaydeep Bagwadkar sir, Abhishek Marotkar sir, and my mother, father and family.",
        "album": [
          "A patriotic song, in white and tricolour.",
          "On stage, with a tabla and keyboard behind her."
        ]
      } },
    { slug: 'anvita-mohod', name: 'Anvita Mohod', ed: 'mumbai-2026', role: 'Artium teacher', line: 'Hindustani vocalist and Artium teacher', does: 'Hindustani classical and film music',
      songs: ['Sunya Sunya'],
      quote: 'When I sing, I am truly myself.',
      bio: 'A Hindustani classical vocalist with a love of film music, Anvita studied engineering before turning to music full time, and is now working on a PhD in music. At unMute Mumbai she sang Sunya Sunya, a Marathi song full of longing.',
      story: {
        "hook": "She wanted the room to feel a song full of longing, even for a moment.",
        "facts": [
          [
            "From",
            "Amravati"
          ],
          [
            "Lives in",
            "Mumbai"
          ],
          [
            "Teaching at Artium since",
            "2024"
          ],
          [
            "Trained in",
            "Hindustani classical"
          ]
        ],
        "audience": "I wanted the audience to feel the depth of emotion and the beauty of the song. It carries a sense of longing and nostalgia, and I wanted people to connect with that, even for a moment.",
        "before": "A mix of excitement, nervousness and gratitude. There was a sense of responsibility to give my best and connect with the audience.",
        "moment": "Appreciation from people in my musical community, especially those I was meeting for the first time.",
        "alongside": "Preparing alongside my learners was a beautiful experience. It gave me a chance to learn, grow and challenge myself while encouraging them to do the same. As a teacher, I grow with every student I teach.",
        "origin": "My parents, especially my mother, were the first to recognise my musical talent, then my gurus nurtured and guided me. The first song I performed on a big stage was Satyam Shivam Sundaram, when I was seven. I started classical training at nine.",
        "turning": "While I was studying engineering, my music had its ups and downs. After I finished my technical education, I took a 180-degree turn and made music my full-time profession.",
        "training": "Visharad in Hindustani classical, an MA in Music, NET qualified, and now working on a PhD in music. Her gurus: Shri Shyamkalyan Kolhale and Shri Sohan Bode.",
        "milestones": [
          "Bewajah, her first original recording",
          "Deva Ganeshay on Artium Originals",
          "Tuch Ahe Sukhakarta with the Pran Choir",
          "Mantra singing for a web series"
        ],
        "listens": [
          "Her gurus",
          "Lata Mangeshkar",
          "Asha Bhosle",
          "Shreya Ghoshal",
          "Sunidhi Chauhan",
          "Kishori Amonkar",
          "Dr Prabha Atre"
        ],
        "signature": {
          "song": "Meri Awaaz Hi Pehchaan Hai",
          "why": "Because music is what has given my life its identity, meaning and purpose."
        },
        "teaching": "Teaching lets me spread an appreciation of music on a much larger scale. Seeing my students grow and develop their skills with sincerity is truly fulfilling.",
        "learnt": "If you want to learn a new skill, neither age nor place should be a barrier.",
        "advice": "Prepare 100%, be confident, believe in yourself, and enjoy the moment rather than worrying about perfection.",
        "family": {
          "text": "Your voice conveys the emotions beautifully.",
          "by": "Ankit, her husband, and Harshlata, her mother"
        },
        "thanks": "My parents, my guru, my husband and all my family, for their constant support, and everyone who believed in me and my singing."
      } },
    { slug: 'anay-pratapwar', name: 'Anay Pratapwar', ed: 'mumbai-2026', line: 'Vocalist and Artium learner', does: 'Western vocals', teacher: 'Sparsh Bajpai',
      songs: ['In Summer'],
      quote: 'When I sing, I feel the emotions in me and in the song.',
      bio: 'Anay is a nine-year-old Western vocalist from Pune, and unMute Mumbai was his first time on a stage. He sang In Summer from Frozen, spoken lines and all.',
      story: {
        "hook": "His first time on any stage, after a week of practice squeezed in while he was unwell.",
        "facts": [
          [
            "From",
            "Pune"
          ],
          [
            "Singing since",
            "2024"
          ],
          [
            "With Artium since",
            "2024"
          ],
          [
            "Prepared for",
            "One week"
          ]
        ],
        "meaning": "“Singing makes me feel alive, and it’s fun.”",
        "hardest": "The song had a talking part, a bit like dubbing, which he had never done before. His teacher guided him through the voice acting.",
        "teacherSaid": "Lots of small things that make a song more engaging.",
        "practice": "Warm-ups, then the same part of the song again and again, trying variations. He had been unwell, so he had thirty minutes a day for a week.",
        "before": "Anxious and nervous. It was his first time on a stage.",
        "moment": "Everyone cheering loudly after the song, and special praise afterwards.",
        "came": "His mother and father.",
        "said": "Encouraging words all round. In his words: “I sang in front of other musicians and people. They liked my performance so much, and they cheered for me after it.”",
        "origin": "His father was learning Western vocals online when Anay, out of nowhere, recorded a song on a singing app and posted it.",
        "first": "Let Me Down Slowly.",
        "turning": "His first online showcase at Artium. It gave him confidence.",
        "milestones": [
          "Two online showcases at Artium",
          "unMute Mumbai, his first stage"
        ],
        "listens": [
          "The Weeknd",
          "Michael Jackson"
        ],
        "signature": {
          "song": "Golden",
          "why": "From KPop Demon Hunters. He adores it."
        },
        "also": [
          "Billie Jean",
          "Love of My Life"
        ],
        "offstage": "Drawing.",
        "family": {
          "text": "It was a proud moment for me, watching him perform at unMute.",
          "by": "Deepa, his mother"
        },
        "thanks": "My parents, my singing teachers, and my mentors in ATDP.",
        "album": [
          "At his mic at home."
        ]
      } },
    { slug: 'sarah-shinde', name: 'Sarah Shinde', ed: 'mumbai-2026', line: 'Vocalist and Artium learner', teacher: 'Abhishek Marotkar',
      songs: ['Tera Mujhse Hai Pehle Ka Nata'],
      quote: 'When I sing, I feel calm, as if I am flying like a free bird.',
      bio: 'Sarah is ten, from Navi Mumbai, and has been training since she was five. At unMute Mumbai she sang Tera Mujhse Hai Pehle Ka Nata in a new arrangement made for the night.',
      story: {
        "hook": "She had to unlearn the version she knew by heart. Then she walked on feeling like a star.",
        "facts": [
          [
            "From",
            "Navi Mumbai"
          ],
          [
            "Singing since",
            "Age 4"
          ],
          [
            "With Artium since",
            "2024"
          ],
          [
            "Prepared for",
            "A week"
          ]
        ],
        "meaning": "She felt proud to be chosen for this song, and blessed to be taught it so differently. She is happy and cheerful every time she sings it.",
        "hardest": "Unlearning the version she had already practised and learning the new arrangement. In the end she was happy to know it both ways.",
        "teacherSaid": "“All the best. Give your best, don’t worry, everything will go perfectly. Just sing your heart out.”",
        "practice": "Practice day was tough, and it was when she realised music is not easy. It needs a lot of practice, and however much you refine, there is still room to improve.",
        "before": "She felt like a star, a performer in the limelight.",
        "moment": "Hearing Artium’s CEO, Ashish Joshi, praise her song, Arya saying she is a fan of her singing, and receiving a certificate signed by Sonu Nigam.",
        "came": "Her grandparents, her mum and dad, and her sister.",
        "said": "They loved her singing.",
        "origin": "At four, she learned a whole song on her own for a Mother’s Day video at school. That was when her mother realised music was in her, and found her first teacher, Ruchira Birje. Sarah began classical training at five.",
        "milestones": [
          "Independence Day and Republic Day in her society never start without her",
          "Selected for her school choir this year",
          "Sang Tagore’s Ekla Cholo Re at Saraswati Puja",
          "Selected for the Artium Showcase and unMute"
        ],
        "listens": [
          "Shreya Ghoshal",
          "Arijit Singh",
          "Lata Mangeshkar",
          "Asha Bhosle",
          "KATSEYE",
          "Sabrina Carpenter",
          "Lady Gaga"
        ],
        "signature": {
          "song": "Sun Raha Hai Na Tu",
          "why": "Sung by Shreya Ghoshal, one of her favourite singers, and a song she finds tough."
        },
        "offstage": "Dance (she has a best dancer award), craft and crochet.",
        "advice": "You got this. You can do it!",
        "family": {
          "text": "She is the best gift God has given me. Mere ghar aayi ek nanhi pari, suron ki leke ladi, sari duniya mein naam ho uska.",
          "by": "Kumkum, her mother"
        },
        "thanks": "Everyone who made this possible."
      } },
    { slug: 'rachel-dohling', name: 'Rachel Dohling', ed: 'mumbai-2026', desig: 'ATDP Mentor & Western Vocals Course Manager', songs: ['Million Reasons'] },
    { slug: 'apeksha-panchal', name: 'Apeksha Panchal', ed: 'mumbai-2026', line: 'Vocalist and Artium learner', teacher: 'Abhishek Marotkar (film music) and Kaustubh Bagchi (Hindustani classical)',
      songs: ['Ae Watan'],
      quote: 'When I sing, I pray to the almighty and get completely involved in giving my level best.',
      bio: 'Apeksha is ten, lives in Doha, and learns film music and Hindustani classical with Artium. At unMute Mumbai she sang Ae Watan from Raazi.',
      story: {
        "hook": "One line in Ae Watan took more work than the rest of the song put together.",
        "facts": [
          [
            "Lives in",
            "Doha, Qatar"
          ],
          [
            "Grew up in",
            "Pune and Doha"
          ],
          [
            "With Artium since",
            "2022"
          ],
          [
            "Practises",
            "An hour a day"
          ]
        ],
        "hardest": "One line: “Lab pe aati hai dua ban ke tamanna meri.”",
        "practice": "An hour every day. Every session leaves her more confident.",
        "before": "A little nervous, and full of excitement.",
        "moment": "Meeting her music mentors, the warm welcome from the whole Artium team, and the snacks.",
        "came": "Her parents, siblings and cousins.",
        "said": "Amazing. She sang very beautifully and confidently, and she had prepared very well.",
        "origin": "She was murmuring and humming spiritual songs and kirtans by the time she was two or three. Before Artium she learned with Abhay Kulkarni sir in Pune and Sundaraman Ayyer.",
        "also": [
          "O Papad Wale",
          "Nagade Sang Dhol",
          "Bapu Sehat Ke Liye"
        ],
        "offstage": "Arts and crafts, and hairstyling.",
        "advice": "Don’t be scared or nervous if you have prepared well. Just chill and relax.",
        "family": {
          "text": "We feel blessed to have a daughter performing with such confidence at this young age. It feels like a miracle, a dream come true, to see what all the effort has led to.",
          "by": "Ashish and Axita, her father and mother"
        },
        "thanks": "The almighty for his blessings, my parents for their constant push, my teachers for their relentless efforts shaping my voice, and a special thanks to Artium Academy for such a wonderful platform."
      } },
    { slug: 'aadya-mohanty', name: 'Aadya Mohanty', ed: 'mumbai-2026', line: 'Vocalist and Artium learner', teacher: 'Sohan Bhattacharjee',
      songs: ['Dil Mein Jagi Dhadkan'],
      quote: 'When I sing, I feel happy and enjoy every moment.',
      bio: 'Aadya is nine, grew up in Mumbai, and won Voice of Powai 2026 in the under-12 category. At unMute Mumbai she sang Dil Mein Jagi Dhadkan from Sur.',
      story: {
        "hook": "Just before walking on, she was still deciding whether to say a few lines first. Nobody else had.",
        "facts": [
          [
            "Grew up in",
            "Mumbai"
          ],
          [
            "Singing for",
            "3½ years"
          ],
          [
            "With Artium since",
            "2025"
          ],
          [
            "Prepared for",
            "Three weeks"
          ]
        ],
        "meaning": "“The girl in the song is just like me. She is full of life, loves music and shares a lovely bond with her teacher. The song reflects my personality, my love for music, and my love and respect for my Sir.”",
        "hardest": "“Planning the breaths between the long phrases, because I had to keep singing without stopping while keeping my energy up for the whole song. And when I first heard the track, it felt different.”",
        "teacherSaid": "Jaydeep sir and Sohan sir planned her breathing through the song with her and guided her with the track. Sohan sir practised with her until she was confident, and told her, “Just be yourself.”",
        "practice": "Warm-ups first, 15 to 20 minutes of breathing, long notes, Om and alankars. Then she revises her last class, going back to the recordings when she needs to. For this song she listened at slow speed and even watched the film up to the song, to get the phrasing and expression. She doesn’t stop until she and her teacher are both satisfied.",
        "before": "Very excited, a little scared, and still deciding whether to say a few lines before singing, since nobody else had.",
        "moment": "Singing the song and hearing the crowd cheer.",
        "came": "Her mother.",
        "said": "A wonderful performance. People loved her confidence, and that she sang such a difficult song so well.",
        "origin": "It started with shloka classes. Slowly she began to enjoy the melody and the rhythm, and music took over. Her first teacher was Kavita Badoni.",
        "first": "Itni Si Hasi.",
        "turning": "Joining Artium and learning with Sohan sir. She loved his classes, and they made her enjoy learning. Her expressions used to be serious; now she sings freely.",
        "milestones": [
          "Voice of Powai 2026, under 12",
          "First prize in singing and shloka, Rhythmite interschool online competition, 2026",
          "Completed Intermediate level in Popular Film Music"
        ],
        "listens": [
          "Sonu Nigam",
          "Shreya Ghoshal",
          "Sunidhi Chauhan"
        ],
        "signature": {
          "song": "Monta Re",
          "why": "“Being half Bengali, I love its melody. It makes me happy.”"
        },
        "offstage": "Drawing, crafts and playing.",
        "advice": "Just sing and have fun.",
        "family": {
          "text": "Watching Aadya perform made me feel incredibly proud and happy, seeing her enjoy every moment on stage.",
          "by": "Her mother"
        },
        "thanks": "My teacher Sohan sir, Jaydeep sir, Abhijeet sir, the digital marketing team and everyone at Artium, my earlier teacher Kavita ma’am, and my friends and family. Special thanks to Bhaiya, who gave me the bee as a sweet memory of my performance.",
        "album": [
          "Mic in both hands, long before Dil Mein Jagi Dhadkan.",
          "An early stage, and a hand to hold on the way down.",
          "Voice of Powai 2026. She won the under-12 title.",
          "Under the lights, mid-song.",
          "Peace signs all round."
        ]
      } },
    { slug: 'ian-daniel', name: 'Ian Daniel', ed: 'mumbai-2026', line: 'Vocalist and Artium learner', does: 'Western vocals', teacher: 'Tamoghno Banerjee',
      songs: ['Listen'],
      quote: 'When I sing, I feel more connected to myself and to music, and I discover myself better.',
      bio: 'Ian is a twelve-year-old Western vocalist from Mumbai who started singing at six, with hymns at school. At unMute Mumbai he sang Listen, the ballad from Dreamgirls.',
      story: {
        "hook": "After the key change comes the hardest stretch of the song: high belts, riffs and runs, with nowhere to hide.",
        "facts": [
          [
            "From",
            "Mumbai"
          ],
          [
            "Singing since",
            "Age 6"
          ],
          [
            "With Artium since",
            "2023"
          ],
          [
            "Practised",
            "30 min, 4 days a week"
          ]
        ],
        "hardest": "After the key change: high belted notes, melismas, riffs and runs, which demanded vocal stamina and emotional expression.",
        "teacherSaid": "“Build your vocal stamina and support, practise religiously and never give up.” And remember that competitions don’t define a musician.",
        "practice": "Breathing, then vocal warm-ups. He breaks the song down while listening, with help from his teacher, does a few lip trills, sings it, then watches his recording to see where he can improve.",
        "before": "A mix of emotions, while the host was introducing him and just before his name was called.",
        "moment": "When the certificates were given out to the performers.",
        "came": "His parents.",
        "said": "Many people congratulated him on his performance and his stage presence.",
        "origin": "At school, with his music teacher Abraham Nadar. He started at six.",
        "first": "As the Deer, a hymn.",
        "turning": "A school inter-house competition.",
        "milestones": [
          "Band IT, winner, Mumbai, 2025 and 2026",
          "Cadence 2025, first runner-up",
          "Viva Star Ensemble 18, first runner-up, 2026"
        ],
        "listens": [
          "Whitney Houston",
          "JVKE",
          "EJAE",
          "CORTIS"
        ],
        "signature": {
          "song": "Never Enough",
          "why": "For the vocal expression, the technique, and the emotion of the song. Close behind is Defying Gravity, which to him is about breaking free and not letting anyone else control you."
        },
        "offstage": "Dancing and painting.",
        "advice": "Take a breath, calm down, go on stage and give it your all.",
        "family": {
          "text": "When I watch Ian perform, I feel nothing but proud. He worked so hard for this song. He’s a little naughty and curious, but most of the time I see the commitment and dedication in him.",
          "by": "Rojirani, his mother"
        },
        "thanks": "My family, my parents, my Artium teacher Tamoghno Banerjee, the whole Artium team, and my former school music teacher, Abraham Nadar.",
        "album": [
          "Before the hymns and the high notes.",
          "Lollipop first. The riffs and runs came later.",
          "Already dancing. He still loves to dance, and to paint.",
          "A few years before his first song, a hymn at school."
        ]
      } },
    { slug: 'kaustubh-bagchi', name: 'Kaustubh Bagchi', ed: 'mumbai-2026', role: 'Artium teacher', line: 'Hindustani vocalist and Artium teacher', does: 'Hindustani classical, ghazal and devotional',
      songs: ['Aao Twist Karein'],
      quote: 'When I sing, I lose myself in the music and find a little more of who I am.',
      bio: 'A Hindustani classical vocalist of the Kasur-Patiala gharana, trained under Shri Anol Chatterjee, Kaustubh stepped well outside that world to sing Aao Twist Karein from Bhoot Bangla. He also sings Guru Bin Kaun Bataave Baat on Artium Originals.',
      story: {
        "hook": "A Hindustani classical vocalist, a retro twist number, and a room he wanted to forget its inhibitions.",
        "facts": [
          [
            "From",
            "Jamshedpur"
          ],
          [
            "Lives in",
            "Mumbai"
          ],
          [
            "Teaching at Artium since",
            "2021"
          ],
          [
            "Gharana",
            "Kasur-Patiala"
          ]
        ],
        "meaning": "Singing Aao Twist Karein at unMute was more than performing a retro favourite. It was about stepping out of my classical space, embracing a different side of myself and celebrating the joy of music. Music doesn’t have to fit into one genre or identity. Sometimes you just have to let go and enjoy the twist.",
        "hardest": "Stepping out of my comfort zone. Trained mainly in Hindustani classical, I had to find the energy, style and attitude of a retro Bollywood number. That challenge was also the most exciting part: learning to let go and be spontaneous.",
        "audience": "I wanted the audience to forget their inhibitions for a few minutes, feel the energy of the song and simply have fun. More than a perfect performance, I wanted everyone to feel part of the celebration.",
        "before": "Excitement, nervousness and anticipation, and the responsibility of representing our Artium family. The moment the music started, the nerves turned into energy.",
        "moment": "The smiles and energy in the audience. And sharing the night with my fellow teachers and learners. It wasn’t just a performance; it was a celebration of the Artium family.",
        "alongside": "For a change, my learners and I shared the same excitement, nervousness and anticipation as performers. We were learning from each other and cheering each other on. Music has no hierarchy.",
        "watching": "As a teacher you see the practice, the doubts and the effort behind the scenes. Seeing it all come together on stage was incredibly fulfilling. In that moment I wasn’t just their teacher; I was their proudest audience member.",
        "origin": "My musical journey began at home, with my mother. I learned first under Guru Smt. Uma Guha, then under my Guruji, Shri Anol Chatterjee. What began as a childhood passion became my life’s purpose.",
        "turning": "Realising music was no longer just a passion but something I wanted to give my life to. My years under Guruji gave that conviction its direction.",
        "training": "MA in Vocal Music, gold medal, Rabindra Bharati University, Kolkata. Sangeet Visharad, Prayag Sangeet Samiti. CCRT scholar, Ministry of Culture.",
        "milestones": [
          "All Jharkhand Music Competition, champion, 2016 and 2017",
          "Classical Voice of India, finalist, 2017",
          "Guru Pranam Music Competition, finalist, 2021",
          "Recorded tracks for Kathak projects curated by Pandit Birju Maharaj, 2024",
          "Raam-Ashtakam, his first original, 2026",
          "Judge for an all-India competition, BARC Tarapur, 2026"
        ],
        "listens": [
          "Ustad Rashid Khan",
          "Pt. Ajoy Chakraborty",
          "Kishore Kumar"
        ],
        "signature": {
          "song": "Guru Bin Kaun Bataave Baat",
          "why": "Released on Artium Originals. Music is not just learning notes; it is a lifelong journey of guidance, surrender and self-discovery. The song is my gratitude to my Guru."
        },
        "teaching": "Sharing what I’ve learnt and watching my students grow, as musicians and as people: discovering their own musical identity, gaining confidence, and feeling the joy of music.",
        "learnt": "Every person learns, expresses and experiences music differently. My learners remind me to be patient, adaptable and open to learning myself. Teaching is a two-way journey.",
        "advice": "Don’t wait until you feel completely ready, because that moment may never come. Trust your preparation and embrace the nerves. The stage is not a place to prove yourself but a place to express yourself. Your first performance doesn’t have to be perfect; it just has to be yours.",
        "family": {
          "text": "He is someone I’ve looked up to since childhood. More than an elder brother, he has been a guiding light. Every time I watch him on stage, I feel inspired all over again.",
          "by": "Rauhik Bagchi, his younger brother"
        },
        "thanks": "Abhijeet Thakur. He came into this as a friend, and he has been so much more. Sometimes you need someone who sees a side of you that you haven’t explored and gently pushes you towards it. This performance wouldn’t have happened without him.",
        "album": [
          "Home ground: Hindustani classical."
        ]
      } },


    /* ---- Kolkata, 22 Jan 2027 (source: Kolkata lineup page) ---- */
    { slug: 'subhankar-banerjee', name: 'Subhankar Banerjee', ed: 'kolkata-2027', photos: ['https://res.cloudinary.com/dd7s6bb58/image/upload/c_fill,g_face,w_600,h_750,q_auto,f_auto/v1789729065/Subhankar_qjyrba.png'] },
    { slug: 'drohan-chakroborty', name: 'Drohan Chakroborty', ed: 'kolkata-2027', photos: ['https://res.cloudinary.com/dd7s6bb58/image/upload/c_fill,g_face,w_600,h_750,q_auto,f_auto/v1789729059/Drohan_eutehn.png'] },
    { slug: 'anik-thakurta', name: 'Anik Thakurta', ed: 'kolkata-2027', photos: ['https://res.cloudinary.com/dd7s6bb58/image/upload/c_crop,x_0.033,y_0.0923,w_0.785,h_0.562,fl_relative/c_fill,w_600,h_750,q_auto,f_auto/v1789729068/Anik_eviii6.jpg'] },
    { slug: 'romi-roy-chowdhury', name: 'Romi Roy Chowdhury', ed: 'kolkata-2027', with: 'duet with Suparno Bhowmick', photos: ['https://res.cloudinary.com/dd7s6bb58/image/upload/c_fill,g_face,w_600,h_750,q_auto,f_auto/v1789729062/Romi_upqh0a.png'] },
    { slug: 'suparno-bhowmick', name: 'Suparno Bhowmick', ed: 'kolkata-2027', with: 'duet with Romi Roy Chowdhury', photos: ['https://res.cloudinary.com/dd7s6bb58/image/upload/c_fill,g_face,w_600,h_750,q_auto,f_auto/v1789729062/Suparno_lke83v.jpg'] },
    { slug: 'sreshtha-haldar', name: 'Sreshtha Haldar', ed: 'kolkata-2027', photos: ['https://res.cloudinary.com/dd7s6bb58/image/upload/c_crop,x_0.2879,y_0.0720,w_0.4046,h_0.4115,fl_relative/c_fill,w_600,h_750,q_auto,f_auto/v1789729059/Sreshtha_chczii.png'] },
    { slug: 'tanula-chakroborty', name: 'Tanula Chakroborty', ed: 'kolkata-2027', photos: ['https://res.cloudinary.com/dd7s6bb58/image/upload/c_fill,g_face,w_600,h_750,q_auto,f_auto/v1789729059/Tanula_ychd8d.png'] },
    { slug: 'sohini-chandra', name: 'Sohini Chandra', ed: 'kolkata-2027', photos: ['https://res.cloudinary.com/dd7s6bb58/image/upload/c_fill,g_face,w_600,h_750,q_auto,f_auto/v1789747254/Sohini_edmlco.png'] },
    { slug: 'rahul-mishra', name: 'Rahul Mishra', ed: 'kolkata-2027', photos: ['https://res.cloudinary.com/dd7s6bb58/image/upload/c_fill,g_face,w_600,h_750,q_auto,f_auto/v1789729059/Rahul_a9groy.png'] },
    { slug: 'aindrila-chakraborty', name: 'Aindrila Chakraborty', ed: 'kolkata-2027', photos: ['https://res.cloudinary.com/dd7s6bb58/image/upload/c_fill,g_face,w_600,h_750,q_auto,f_auto/v1789729063/Aindrila_pdfa7r.jpg'] }
  ]
};

/* Artists with a vids list: their songs and main video come from it. */
window.UNMUTE.artists.forEach(function (a) {
  if (a.vids && a.vids.length) { a.songs = a.vids.map(function (v) { return v.song; }); a.video = a.video || a.vids[0].id; }
});
/* LOCAL PHOTOS: written by tools/photos.py, do not edit */
(function (L) {
  window.UNMUTE.focus = L.focus;   // where the face is in each photo (0..1), so crops keep it in view
  window.UNMUTE.editions.forEach(function (e) { if (L.groups[e.id]) e.group = L.groups[e.id]; });
  window.UNMUTE.artists.forEach(function (a) {
    if (L.artists[a.slug]) a.photos = L.artists[a.slug];
    if (L.lineup[a.slug]) a.lineupPhoto = L.lineup[a.slug];
    if (L.hero[a.slug]) a.heroPhoto = L.hero[a.slug];
    if (L.about[a.slug]) a.aboutPhoto = L.about[a.slug];
    if (L.aboutTall[a.slug]) a.aboutTall = L.aboutTall[a.slug];
    if (L.album && L.album[a.slug]) a.albumPhotos = L.album[a.slug];
  });
})({
 "artists": {
  "abhijeet-thakur": [
   "img/mumbai-2025/abhijeet-thakur-1.jpg",
   "img/mumbai-2025/abhijeet-thakur-2.jpg"
  ],
  "shrey-jadav": [
   "img/mumbai-2025/shrey-jadav-1.jpg",
   "img/mumbai-2025/shrey-jadav-2.jpg"
  ],
  "hridaya-dande": [
   "img/mumbai-2025/hridaya-dande-1.jpg",
   "img/mumbai-2025/hridaya-dande-2.jpg"
  ],
  "prissha-cholera": [
   "img/mumbai-2025/prissha-cholera-1.jpg",
   "img/mumbai-2025/prissha-cholera-2.jpg"
  ],
  "neev-kanani": [
   "img/mumbai-2025/neev-kanani-1.jpg",
   "img/mumbai-2025/neev-kanani-2.jpg"
  ],
  "abhishek-marotkar": [
   "img/mumbai-2025/abhishek-marotkar-1.jpg",
   "img/mumbai-2025/abhishek-marotkar-2.jpg"
  ],
  "jaydeep": [
   "img/mumbai-2025/jaydeep-1.jpg",
   "img/mumbai-2025/jaydeep-2.jpg"
  ],
  "sudhanshu-shome": [
   "img/mumbai-2025/sudhanshu-shome-1.jpg",
   "img/mumbai-2025/sudhanshu-shome-2.jpg"
  ],
  "shalini-bairagi": [
   "img/mumbai-2025/shalini-bairagi-1.jpg",
   "img/mumbai-2025/shalini-bairagi-2.jpg"
  ],
  "lekhashree-rajashekhar": [
   "img/mumbai-2025/lekhashree-rajashekhar-1.jpg",
   "img/mumbai-2025/lekhashree-rajashekhar-2.jpg"
  ],
  "prashanthine-saravanan": [
   "img/chennai-2026/prashanthine-saravanan-1.jpg",
   "img/chennai-2026/prashanthine-saravanan-2.jpg"
  ],
  "ahana-balaji": [
   "img/chennai-2026/ahana-balaji-1.jpg",
   "img/chennai-2026/ahana-balaji-2.jpg"
  ],
  "aairah-singh": [
   "img/chennai-2026/aairah-singh-1.jpg",
   "img/chennai-2026/aairah-singh-2.jpg"
  ],
  "ridhudev": [
   "img/chennai-2026/ridhudev-1.jpg",
   "img/chennai-2026/ridhudev-2.jpg"
  ],
  "emilin": [
   "img/chennai-2026/emilin-1.jpg",
   "img/chennai-2026/emilin-2.jpg"
  ],
  "thanika-varunkumar": [
   "img/london-2026/thanika-varunkumar-1.jpg",
   "img/london-2026/thanika-varunkumar-2.jpg"
  ],
  "sudheesh-kakkunath": [
   "img/london-2026/sudheesh-kakkunath-1.jpg",
   "img/london-2026/sudheesh-kakkunath-2.jpg"
  ],
  "radnyee-marotkar": [
   "img/mumbai-2026/radnyee-marotkar-1.jpg",
   "img/mumbai-2026/radnyee-marotkar-2.jpg",
   "img/mumbai-2026/radnyee-marotkar-3.jpg",
   "img/mumbai-2026/radnyee-marotkar-4.jpg"
  ],
  "anvita-mohod": [
   "img/mumbai-2026/anvita-mohod-1.jpg",
   "img/mumbai-2026/anvita-mohod-2.jpg",
   "img/mumbai-2026/anvita-mohod-3.jpg",
   "img/mumbai-2026/anvita-mohod-4.jpg"
  ],
  "anay-pratapwar": [
   "img/mumbai-2026/anay-pratapwar-1.jpg",
   "img/mumbai-2026/anay-pratapwar-2.jpg",
   "img/mumbai-2026/anay-pratapwar-3.jpg",
   "img/mumbai-2026/anay-pratapwar-4.jpg"
  ],
  "sarah-shinde": [
   "img/mumbai-2026/sarah-shinde-1.jpg",
   "img/mumbai-2026/sarah-shinde-2.jpg",
   "img/mumbai-2026/sarah-shinde-3.jpg",
   "img/mumbai-2026/sarah-shinde-4.jpg"
  ],
  "rachel-dohling": [
   "img/mumbai-2026/rachel-dohling-1.jpg",
   "img/mumbai-2026/rachel-dohling-2.jpg",
   "img/mumbai-2026/rachel-dohling-3.jpg",
   "img/mumbai-2026/rachel-dohling-4.jpg"
  ],
  "apeksha-panchal": [
   "img/mumbai-2026/apeksha-panchal-1.jpg",
   "img/mumbai-2026/apeksha-panchal-2.jpg",
   "img/mumbai-2026/apeksha-panchal-3.jpg"
  ],
  "aadya-mohanty": [
   "img/mumbai-2026/aadya-mohanty-1.jpg",
   "img/mumbai-2026/aadya-mohanty-2.jpg",
   "img/mumbai-2026/aadya-mohanty-3.jpg",
   "img/mumbai-2026/aadya-mohanty-4.jpg"
  ],
  "ian-daniel": [
   "img/mumbai-2026/ian-daniel-1.jpg",
   "img/mumbai-2026/ian-daniel-2.jpg",
   "img/mumbai-2026/ian-daniel-3.jpg",
   "img/mumbai-2026/ian-daniel-4.jpg"
  ],
  "kaustubh-bagchi": [
   "img/mumbai-2026/kaustubh-bagchi-1.jpg",
   "img/mumbai-2026/kaustubh-bagchi-2.jpg",
   "img/mumbai-2026/kaustubh-bagchi-3.jpg",
   "img/mumbai-2026/kaustubh-bagchi-4.jpg"
  ]
 },
 "groups": {
  "mumbai-2026": "img/mumbai-2026/group.jpg"
 },
 "lineup": {
  "radnyee-marotkar": "img/mumbai-2026/radnyee-marotkar-lineup.jpg",
  "anvita-mohod": "img/mumbai-2026/anvita-mohod-lineup.jpg",
  "anay-pratapwar": "img/mumbai-2026/anay-pratapwar-lineup.jpg",
  "sarah-shinde": "img/mumbai-2026/sarah-shinde-lineup.jpg",
  "rachel-dohling": "img/mumbai-2026/rachel-dohling-lineup.jpg",
  "apeksha-panchal": "img/mumbai-2026/apeksha-panchal-lineup.jpg",
  "aadya-mohanty": "img/mumbai-2026/aadya-mohanty-lineup.jpg",
  "ian-daniel": "img/mumbai-2026/ian-daniel-lineup.jpg",
  "kaustubh-bagchi": "img/mumbai-2026/kaustubh-bagchi-lineup.jpg"
 },
 "hero": {
  "bhavya-tumuluru": "img/hyderabad-2026/bhavya-tumuluru-hero.jpg",
  "pt-gayathri": "img/hyderabad-2026/pt-gayathri-hero.jpg",
  "chinmayee-madha": "img/hyderabad-2026/chinmayee-madha-hero.jpg",
  "akshita-pola": "img/hyderabad-2026/akshita-pola-hero.jpg",
  "inaya-sharma": "img/hyderabad-2026/inaya-sharma-hero.jpg",
  "anvitha-gantasala": "img/hyderabad-2026/anvitha-gantasala-hero.jpg",
  "alyna-shaikh": "img/hyderabad-2026/alyna-shaikh-hero.jpg",
  "abhijeet-thakur": "img/mumbai-2025/abhijeet-thakur-hero.jpg",
  "shrey-jadav": "img/mumbai-2025/shrey-jadav-hero.jpg",
  "hridaya-dande": "img/mumbai-2025/hridaya-dande-hero.jpg",
  "prissha-cholera": "img/mumbai-2025/prissha-cholera-hero.jpg",
  "neev-kanani": "img/mumbai-2025/neev-kanani-hero.jpg",
  "abhishek-marotkar": "img/mumbai-2025/abhishek-marotkar-hero.jpg",
  "sudhanshu-shome": "img/mumbai-2025/sudhanshu-shome-hero.jpg",
  "shalini-bairagi": "img/mumbai-2025/shalini-bairagi-hero.jpg",
  "lekhashree-rajashekhar": "img/mumbai-2025/lekhashree-rajashekhar-hero.jpg",
  "aradhya-rao": "img/bangalore-2025/aradhya-rao-hero.jpg",
  "rohit-sundar": "img/bangalore-2025/rohit-sundar-hero.jpg",
  "sparsh-singhal": "img/bangalore-2025/sparsh-singhal-hero.jpg",
  "ananya-s-g": "img/bangalore-2025/ananya-s-g-hero.jpg",
  "tejashree-kulkarni": "img/bangalore-2025/tejashree-kulkarni-hero.jpg",
  "prashanthine-saravanan": "img/chennai-2026/prashanthine-saravanan-hero.jpg",
  "ahana-balaji": "img/chennai-2026/ahana-balaji-hero.jpg",
  "aairah-singh": "img/chennai-2026/aairah-singh-hero.jpg",
  "ridhudev": "img/chennai-2026/ridhudev-hero.jpg",
  "vinisha-vinoth": "img/chennai-2026/vinisha-vinoth-hero.jpg",
  "swarthamikaa": "img/chennai-2026/swarthamikaa-hero.jpg",
  "emilin": "img/chennai-2026/emilin-hero.jpg",
  "thanika-varunkumar": "img/london-2026/thanika-varunkumar-hero.jpg",
  "preksha-mathur": "img/london-2026/preksha-mathur-hero.jpg",
  "sudheesh-kakkunath": "img/london-2026/sudheesh-kakkunath-hero.jpg",
  "minnu-elsa-varghese": "img/london-2026/minnu-elsa-varghese-hero.jpg",
  "radnyee-marotkar": "img/mumbai-2026/radnyee-marotkar-hero.jpg",
  "anvita-mohod": "img/mumbai-2026/anvita-mohod-hero.jpg",
  "anay-pratapwar": "img/mumbai-2026/anay-pratapwar-hero.jpg",
  "sarah-shinde": "img/mumbai-2026/sarah-shinde-hero.jpg",
  "rachel-dohling": "img/mumbai-2026/rachel-dohling-hero.jpg",
  "apeksha-panchal": "img/mumbai-2026/apeksha-panchal-hero.jpg",
  "aadya-mohanty": "img/mumbai-2026/aadya-mohanty-hero.jpg",
  "ian-daniel": "img/mumbai-2026/ian-daniel-hero.jpg",
  "kaustubh-bagchi": "img/mumbai-2026/kaustubh-bagchi-hero.jpg"
 },
 "about": {
  "bhavya-tumuluru": "img/hyderabad-2026/bhavya-tumuluru-about.jpg",
  "pt-gayathri": "img/hyderabad-2026/pt-gayathri-about.jpg",
  "alyna-shaikh": "img/hyderabad-2026/alyna-shaikh-about.jpg",
  "thanika-varunkumar": "img/london-2026/thanika-varunkumar-about.jpg",
  "preksha-mathur": "img/london-2026/preksha-mathur-about.jpg",
  "radnyee-marotkar": "img/mumbai-2026/radnyee-marotkar-about.jpg",
  "anvita-mohod": "img/mumbai-2026/anvita-mohod-about.jpg",
  "anay-pratapwar": "img/mumbai-2026/anay-pratapwar-about.jpg",
  "sarah-shinde": "img/mumbai-2026/sarah-shinde-about.jpg",
  "rachel-dohling": "img/mumbai-2026/rachel-dohling-about.jpg",
  "apeksha-panchal": "img/mumbai-2026/apeksha-panchal-about.jpg",
  "aadya-mohanty": "img/mumbai-2026/aadya-mohanty-about.jpg",
  "ian-daniel": "img/mumbai-2026/ian-daniel-about.jpg",
  "kaustubh-bagchi": "img/mumbai-2026/kaustubh-bagchi-about.jpg"
 },
 "aboutTall": {
  "pt-gayathri": "img/hyderabad-2026/pt-gayathri-about-tall.jpg"
 },
 "album": {
  "radnyee-marotkar": [
   "img/mumbai-2026/album/radnyee-marotkar-1.jpg",
   "img/mumbai-2026/album/radnyee-marotkar-2.jpg"
  ],
  "anay-pratapwar": [
   "img/mumbai-2026/album/anay-pratapwar-1.jpg"
  ],
  "aadya-mohanty": [
   "img/mumbai-2026/album/aadya-mohanty-1.jpg",
   "img/mumbai-2026/album/aadya-mohanty-2.jpg",
   "img/mumbai-2026/album/aadya-mohanty-3.jpg",
   "img/mumbai-2026/album/aadya-mohanty-4.jpg",
   "img/mumbai-2026/album/aadya-mohanty-5.jpg"
  ],
  "ian-daniel": [
   "img/mumbai-2026/album/ian-daniel-1.jpg",
   "img/mumbai-2026/album/ian-daniel-2.jpg",
   "img/mumbai-2026/album/ian-daniel-3.jpg",
   "img/mumbai-2026/album/ian-daniel-4.jpg"
  ],
  "kaustubh-bagchi": [
   "img/mumbai-2026/album/kaustubh-bagchi-1.jpg"
  ]
 },
 "focus": {
  "clw:v1778843633/AT_SJ_tzpz1n.jpg": [
   0.285,
   0.198
  ],
  "clw:v1780150465/WhatsApp_Image_2026-05-29_at_3.48.13_PM_dlcpas.jpg": [
   0.454,
   0.418
  ],
  "clw:v1791348629/Screenshot_2026-10-07_at_10.10.00_AM_r21uxz.png": [
   0.508,
   0.334
  ],
  "https://res.cloudinary.com/dd7s6bb58/image/upload/c_crop,x_0.033,y_0.0923,w_0.785,h_0.562,fl_relative/c_fill,w_600,h_750,q_auto,f_auto/v1789729068/Anik_eviii6.jpg": [
   0.527,
   0.358
  ],
  "https://res.cloudinary.com/dd7s6bb58/image/upload/c_crop,x_0.2879,y_0.0720,w_0.4046,h_0.4115,fl_relative/c_fill,w_600,h_750,q_auto,f_auto/v1789729059/Sreshtha_chczii.png": [
   0.544,
   0.363
  ],
  "https://res.cloudinary.com/dd7s6bb58/image/upload/c_fill,g_face,w_600,h_750,q_auto,f_auto/v1789729059/Drohan_eutehn.png": [
   0.464,
   0.255
  ],
  "https://res.cloudinary.com/dd7s6bb58/image/upload/c_fill,g_face,w_600,h_750,q_auto,f_auto/v1789729059/Rahul_a9groy.png": [
   0.463,
   0.323
  ],
  "https://res.cloudinary.com/dd7s6bb58/image/upload/c_fill,g_face,w_600,h_750,q_auto,f_auto/v1789729059/Tanula_ychd8d.png": [
   0.514,
   0.255
  ],
  "https://res.cloudinary.com/dd7s6bb58/image/upload/c_fill,g_face,w_600,h_750,q_auto,f_auto/v1789729062/Romi_upqh0a.png": [
   0.402,
   0.289
  ],
  "https://res.cloudinary.com/dd7s6bb58/image/upload/c_fill,g_face,w_600,h_750,q_auto,f_auto/v1789729062/Suparno_lke83v.jpg": [
   0.501,
   0.301
  ],
  "https://res.cloudinary.com/dd7s6bb58/image/upload/c_fill,g_face,w_600,h_750,q_auto,f_auto/v1789729063/Aindrila_pdfa7r.jpg": [
   0.53,
   0.308
  ],
  "https://res.cloudinary.com/dd7s6bb58/image/upload/c_fill,g_face,w_600,h_750,q_auto,f_auto/v1789729065/Subhankar_qjyrba.png": [
   0.505,
   0.329
  ],
  "https://res.cloudinary.com/dd7s6bb58/image/upload/c_fill,g_face,w_600,h_750,q_auto,f_auto/v1789747254/Sohini_edmlco.png": [
   0.506,
   0.276
  ],
  "img/bangalore-2025/ananya-s-g-hero.jpg": [
   0.623,
   0.46
  ],
  "img/bangalore-2025/aradhya-rao-hero.jpg": [
   0.532,
   0.346
  ],
  "img/bangalore-2025/rohit-sundar-hero.jpg": [
   0.544,
   0.398
  ],
  "img/bangalore-2025/sparsh-singhal-hero.jpg": [
   0.482,
   0.269
  ],
  "img/bangalore-2025/tejashree-kulkarni-hero.jpg": [
   0.558,
   0.393
  ],
  "img/chennai-2026/aairah-singh-1.jpg": [
   0.455,
   0.197
  ],
  "img/chennai-2026/aairah-singh-2.jpg": [
   0.533,
   0.282
  ],
  "img/chennai-2026/aairah-singh-hero.jpg": [
   0.452,
   0.193
  ],
  "img/chennai-2026/ahana-balaji-1.jpg": [
   0.514,
   0.24
  ],
  "img/chennai-2026/ahana-balaji-2.jpg": [
   0.491,
   0.402
  ],
  "img/chennai-2026/ahana-balaji-hero.jpg": [
   0.544,
   0.241
  ],
  "img/chennai-2026/emilin-1.jpg": [
   0.535,
   0.314
  ],
  "img/chennai-2026/emilin-2.jpg": [
   0.456,
   0.305
  ],
  "img/chennai-2026/emilin-hero.jpg": [
   0.493,
   0.312
  ],
  "img/chennai-2026/prashanthine-saravanan-1.jpg": [
   0.88,
   0.472
  ],
  "img/chennai-2026/prashanthine-saravanan-2.jpg": [
   0.482,
   0.374
  ],
  "img/chennai-2026/prashanthine-saravanan-hero.jpg": [
   0.511,
   0.453
  ],
  "img/chennai-2026/ridhudev-1.jpg": [
   0.458,
   0.348
  ],
  "img/chennai-2026/ridhudev-2.jpg": [
   0.553,
   0.262
  ],
  "img/chennai-2026/ridhudev-hero.jpg": [
   0.458,
   0.345
  ],
  "img/chennai-2026/swarthamikaa-hero.jpg": [
   0.48,
   0.229
  ],
  "img/chennai-2026/vinisha-vinoth-hero.jpg": [
   0.456,
   0.292
  ],
  "img/hyderabad-2026/akshita-pola-hero.jpg": [
   0.556,
   0.43
  ],
  "img/hyderabad-2026/alyna-shaikh-about.jpg": [
   0.575,
   0.314
  ],
  "img/hyderabad-2026/alyna-shaikh-hero.jpg": [
   0.53,
   0.353
  ],
  "img/hyderabad-2026/anvitha-gantasala-hero.jpg": [
   0.346,
   0.319
  ],
  "img/hyderabad-2026/bhavya-tumuluru-about.jpg": [
   0.465,
   0.25
  ],
  "img/hyderabad-2026/bhavya-tumuluru-hero.jpg": [
   0.47,
   0.234
  ],
  "img/hyderabad-2026/chinmayee-madha-hero.jpg": [
   0.498,
   0.22
  ],
  "img/hyderabad-2026/inaya-sharma-hero.jpg": [
   0.473,
   0.273
  ],
  "img/hyderabad-2026/pt-gayathri-about-tall.jpg": [
   0.528,
   0.308
  ],
  "img/hyderabad-2026/pt-gayathri-about.jpg": [
   0.511,
   0.285
  ],
  "img/hyderabad-2026/pt-gayathri-hero.jpg": [
   0.534,
   0.423
  ],
  "img/london-2026/minnu-elsa-varghese-hero.jpg": [
   0.53,
   0.316
  ],
  "img/london-2026/preksha-mathur-about.jpg": [
   0.71,
   0.24
  ],
  "img/london-2026/preksha-mathur-hero.jpg": [
   0.539,
   0.206
  ],
  "img/london-2026/sudheesh-kakkunath-1.jpg": [
   0.418,
   0.4
  ],
  "img/london-2026/sudheesh-kakkunath-2.jpg": [
   0.289,
   0.417
  ],
  "img/london-2026/sudheesh-kakkunath-hero.jpg": [
   0.516,
   0.23
  ],
  "img/london-2026/thanika-varunkumar-1.jpg": [
   0.873,
   0.366
  ],
  "img/london-2026/thanika-varunkumar-2.jpg": [
   0.913,
   0.341
  ],
  "img/london-2026/thanika-varunkumar-about.jpg": [
   0.465,
   0.371
  ],
  "img/london-2026/thanika-varunkumar-hero.jpg": [
   0.584,
   0.366
  ],
  "img/mumbai-2025/abhijeet-thakur-1.jpg": [
   0.436,
   0.198
  ],
  "img/mumbai-2025/abhijeet-thakur-2.jpg": [
   0.298,
   0.247
  ],
  "img/mumbai-2025/abhijeet-thakur-hero.jpg": [
   0.52,
   0.267
  ],
  "img/mumbai-2025/abhishek-marotkar-1.jpg": [
   0.465,
   0.205
  ],
  "img/mumbai-2025/abhishek-marotkar-2.jpg": [
   0.353,
   0.277
  ],
  "img/mumbai-2025/abhishek-marotkar-hero.jpg": [
   0.445,
   0.203
  ],
  "img/mumbai-2025/hridaya-dande-1.jpg": [
   0.607,
   0.271
  ],
  "img/mumbai-2025/hridaya-dande-2.jpg": [
   0.605,
   0.278
  ],
  "img/mumbai-2025/hridaya-dande-hero.jpg": [
   0.542,
   0.271
  ],
  "img/mumbai-2025/jaydeep-1.jpg": [
   0.347,
   0.449
  ],
  "img/mumbai-2025/jaydeep-2.jpg": [
   0.307,
   0.215
  ],
  "img/mumbai-2025/lekhashree-rajashekhar-1.jpg": [
   0.41,
   0.355
  ],
  "img/mumbai-2025/lekhashree-rajashekhar-2.jpg": [
   0.636,
   0.344
  ],
  "img/mumbai-2025/lekhashree-rajashekhar-hero.jpg": [
   0.415,
   0.354
  ],
  "img/mumbai-2025/neev-kanani-1.jpg": [
   0.414,
   0.197
  ],
  "img/mumbai-2025/neev-kanani-2.jpg": [
   0.477,
   0.189
  ],
  "img/mumbai-2025/neev-kanani-hero.jpg": [
   0.564,
   0.204
  ],
  "img/mumbai-2025/prissha-cholera-1.jpg": [
   0.795,
   0.268
  ],
  "img/mumbai-2025/prissha-cholera-2.jpg": [
   0.471,
   0.335
  ],
  "img/mumbai-2025/prissha-cholera-hero.jpg": [
   0.615,
   0.267
  ],
  "img/mumbai-2025/shalini-bairagi-1.jpg": [
   0.653,
   0.325
  ],
  "img/mumbai-2025/shalini-bairagi-2.jpg": [
   0.677,
   0.342
  ],
  "img/mumbai-2025/shalini-bairagi-hero.jpg": [
   0.58,
   0.327
  ],
  "img/mumbai-2025/shrey-jadav-1.jpg": [
   0.562,
   0.231
  ],
  "img/mumbai-2025/shrey-jadav-2.jpg": [
   0.475,
   0.244
  ],
  "img/mumbai-2025/shrey-jadav-hero.jpg": [
   0.52,
   0.267
  ],
  "img/mumbai-2025/sudhanshu-shome-1.jpg": [
   0.66,
   0.278
  ],
  "img/mumbai-2025/sudhanshu-shome-2.jpg": [
   0.621,
   0.234
  ],
  "img/mumbai-2025/sudhanshu-shome-hero.jpg": [
   0.642,
   0.273
  ],
  "img/mumbai-2026/aadya-mohanty-1.jpg": [
   0.551,
   0.24
  ],
  "img/mumbai-2026/aadya-mohanty-2.jpg": [
   0.5,
   0.25
  ],
  "img/mumbai-2026/aadya-mohanty-3.jpg": [
   0.499,
   0.256
  ],
  "img/mumbai-2026/aadya-mohanty-4.jpg": [
   0.5,
   0.259
  ],
  "img/mumbai-2026/aadya-mohanty-about.jpg": [
   0.517,
   0.049
  ],
  "img/mumbai-2026/aadya-mohanty-hero.jpg": [
   0.427,
   0.349
  ],
  "img/mumbai-2026/aadya-mohanty-lineup.jpg": [
   0.546,
   0.348
  ],
  "img/mumbai-2026/anay-pratapwar-1.jpg": [
   0.533,
   0.265
  ],
  "img/mumbai-2026/anay-pratapwar-2.jpg": [
   0.497,
   0.329
  ],
  "img/mumbai-2026/anay-pratapwar-3.jpg": [
   0.431,
   0.255
  ],
  "img/mumbai-2026/anay-pratapwar-4.jpg": [
   0.506,
   0.26
  ],
  "img/mumbai-2026/anay-pratapwar-about.jpg": [
   0.346,
   0.282
  ],
  "img/mumbai-2026/anay-pratapwar-hero.jpg": [
   0.401,
   0.372
  ],
  "img/mumbai-2026/anay-pratapwar-lineup.jpg": [
   0.477,
   0.313
  ],
  "img/mumbai-2026/anvita-mohod-1.jpg": [
   0.499,
   0.259
  ],
  "img/mumbai-2026/anvita-mohod-2.jpg": [
   0.499,
   0.184
  ],
  "img/mumbai-2026/anvita-mohod-3.jpg": [
   0.499,
   0.258
  ],
  "img/mumbai-2026/anvita-mohod-4.jpg": [
   0.555,
   0.253
  ],
  "img/mumbai-2026/anvita-mohod-about.jpg": [
   0.361,
   0.292
  ],
  "img/mumbai-2026/anvita-mohod-hero.jpg": [
   0.56,
   0.291
  ],
  "img/mumbai-2026/anvita-mohod-lineup.jpg": [
   0.501,
   0.302
  ],
  "img/mumbai-2026/apeksha-panchal-1.jpg": [
   0.507,
   0.307
  ],
  "img/mumbai-2026/apeksha-panchal-2.jpg": [
   0.496,
   0.238
  ],
  "img/mumbai-2026/apeksha-panchal-3.jpg": [
   0.499,
   0.241
  ],
  "img/mumbai-2026/apeksha-panchal-4.jpg": [
   0.501,
   0.233
  ],
  "img/mumbai-2026/apeksha-panchal-about.jpg": [
   0.66,
   0.302
  ],
  "img/mumbai-2026/apeksha-panchal-hero.jpg": [
   0.529,
   0.375
  ],
  "img/mumbai-2026/apeksha-panchal-lineup.jpg": [
   0.525,
   0.287
  ],
  "img/mumbai-2026/group.jpg": [
   0.445,
   0.174
  ],
  "img/mumbai-2026/ian-daniel-1.jpg": [
   0.494,
   0.232
  ],
  "img/mumbai-2026/ian-daniel-2.jpg": [
   0.43,
   0.167
  ],
  "img/mumbai-2026/ian-daniel-3.jpg": [
   0.498,
   0.262
  ],
  "img/mumbai-2026/ian-daniel-4.jpg": [
   0.498,
   0.185
  ],
  "img/mumbai-2026/ian-daniel-about.jpg": [
   0.497,
   0.369
  ],
  "img/mumbai-2026/ian-daniel-hero.jpg": [
   0.55,
   0.374
  ],
  "img/mumbai-2026/ian-daniel-lineup.jpg": [
   0.5,
   0.353
  ],
  "img/mumbai-2026/kaustubh-bagchi-1.jpg": [
   0.545,
   0.344
  ],
  "img/mumbai-2026/kaustubh-bagchi-2.jpg": [
   0.358,
   0.195
  ],
  "img/mumbai-2026/kaustubh-bagchi-3.jpg": [
   0.499,
   0.274
  ],
  "img/mumbai-2026/kaustubh-bagchi-4.jpg": [
   0.546,
   0.255
  ],
  "img/mumbai-2026/kaustubh-bagchi-about.jpg": [
   0.501,
   0.293
  ],
  "img/mumbai-2026/kaustubh-bagchi-hero.jpg": [
   0.472,
   0.395
  ],
  "img/mumbai-2026/kaustubh-bagchi-lineup.jpg": [
   0.453,
   0.304
  ],
  "img/mumbai-2026/rachel-dohling-1.jpg": [
   0.577,
   0.328
  ],
  "img/mumbai-2026/rachel-dohling-2.jpg": [
   0.503,
   0.224
  ],
  "img/mumbai-2026/rachel-dohling-3.jpg": [
   0.502,
   0.295
  ],
  "img/mumbai-2026/rachel-dohling-4.jpg": [
   0.503,
   0.301
  ],
  "img/mumbai-2026/rachel-dohling-about.jpg": [
   0.5,
   0.312
  ],
  "img/mumbai-2026/rachel-dohling-hero.jpg": [
   0.432,
   0.38
  ],
  "img/mumbai-2026/rachel-dohling-lineup.jpg": [
   0.549,
   0.243
  ],
  "img/mumbai-2026/radnyee-marotkar-1.jpg": [
   0.549,
   0.192
  ],
  "img/mumbai-2026/radnyee-marotkar-2.jpg": [
   0.498,
   0.283
  ],
  "img/mumbai-2026/radnyee-marotkar-3.jpg": [
   0.5,
   0.264
  ],
  "img/mumbai-2026/radnyee-marotkar-4.jpg": [
   0.548,
   0.196
  ],
  "img/mumbai-2026/radnyee-marotkar-about.jpg": [
   0.499,
   0.266
  ],
  "img/mumbai-2026/radnyee-marotkar-hero.jpg": [
   0.34,
   0.384
  ],
  "img/mumbai-2026/radnyee-marotkar-lineup.jpg": [
   0.465,
   0.25
  ],
  "img/mumbai-2026/sarah-shinde-1.jpg": [
   0.584,
   0.235
  ],
  "img/mumbai-2026/sarah-shinde-2.jpg": [
   0.501,
   0.237
  ],
  "img/mumbai-2026/sarah-shinde-3.jpg": [
   0.443,
   0.251
  ],
  "img/mumbai-2026/sarah-shinde-4.jpg": [
   0.497,
   0.256
  ],
  "img/mumbai-2026/sarah-shinde-about.jpg": [
   0.501,
   0.297
  ],
  "img/mumbai-2026/sarah-shinde-hero.jpg": [
   0.503,
   0.268
  ],
  "img/mumbai-2026/sarah-shinde-lineup.jpg": [
   0.475,
   0.2
  ],
  "yt:-E7BeS3biTk:1": [
   0.418,
   0.286
  ],
  "yt:-E7BeS3biTk:2": [
   0.457,
   0.271
  ],
  "yt:0IJtc5Ji9iM:0": [
   0.232,
   0.185
  ],
  "yt:0IJtc5Ji9iM:2": [
   0.487,
   0.29
  ],
  "yt:1Kjr7pRAonA:2": [
   0.558,
   0.355
  ],
  "yt:1Kjr7pRAonA:3": [
   0.565,
   0.325
  ],
  "yt:6mXIgY4jVTg:1": [
   0.49,
   0.352
  ],
  "yt:6mXIgY4jVTg:2": [
   0.565,
   0.359
  ],
  "yt:8YY47vMI1GQ:2": [
   0.542,
   0.404
  ],
  "yt:8YY47vMI1GQ:3": [
   0.538,
   0.444
  ],
  "yt:981RlPuL39U:0": [
   0.328,
   0.223
  ],
  "yt:981RlPuL39U:2": [
   0.488,
   0.255
  ],
  "yt:9xBfhGA2F2I:1": [
   0.644,
   0.333
  ],
  "yt:9xBfhGA2F2I:2": [
   0.643,
   0.385
  ],
  "yt:Bg0IC9r5qiE:1": [
   0.668,
   0.295
  ],
  "yt:Bg0IC9r5qiE:2": [
   0.559,
   0.297
  ],
  "yt:E469HHvNbeM:0": [
   0.33,
   0.229
  ],
  "yt:EUxpadZYVNI:0": [
   0.346,
   0.241
  ],
  "yt:Gprj7NRsib0:2": [
   0.501,
   0.26
  ],
  "yt:IDqxB9fVExY:1": [
   0.543,
   0.345
  ],
  "yt:J4BMC6lsPdg:1": [
   0.536,
   0.292
  ],
  "yt:J4BMC6lsPdg:2": [
   0.538,
   0.28
  ],
  "yt:OgKnGj5L5Fo:0": [
   0.273,
   0.253
  ],
  "yt:S0VNwOoyYZ0:0": [
   0.278,
   0.218
  ],
  "yt:T0EbAplp7ow:0": [
   0.312,
   0.267
  ],
  "yt:U7FDQc14Vgw:0": [
   0.407,
   0.195
  ],
  "yt:U7FDQc14Vgw:2": [
   0.539,
   0.241
  ],
  "yt:YDMLSihoY3s:0": [
   0.224,
   0.225
  ],
  "yt:YDMLSihoY3s:1": [
   0.488,
   0.262
  ],
  "yt:cHwaOTW3W_s:0": [
   0.512,
   0.244
  ],
  "yt:cHwaOTW3W_s:2": [
   0.561,
   0.294
  ],
  "yt:h0yPQL2i3NE:0": [
   0.307,
   0.222
  ],
  "yt:h0yPQL2i3NE:1": [
   0.401,
   0.216
  ],
  "yt:mA_tKjFTiiQ:1": [
   0.444,
   0.189
  ],
  "yt:mA_tKjFTiiQ:2": [
   0.484,
   0.2
  ],
  "yt:qWxe53KyZzc:1": [
   0.519,
   0.235
  ],
  "yt:qWxe53KyZzc:2": [
   0.514,
   0.241
  ],
  "yt:rv0HpfKsSoE:0": [
   0.517,
   0.229
  ],
  "yt:rv0HpfKsSoE:2": [
   0.784,
   0.426
  ],
  "yt:vcypATSglXY:0": [
   0.256,
   0.188
  ],
  "yt:wZyXwiZFTxs:0": [
   0.285,
   0.238
  ],
  "yt:wZyXwiZFTxs:1": [
   0.36,
   0.446
  ],
  "yt:zfrRiUW48uY:0": [
   0.311,
   0.226
  ],
  "img/mumbai-2026/album/radnyee-marotkar-1.jpg": [
   0.438,
   0.314
  ],
  "img/mumbai-2026/album/radnyee-marotkar-2.jpg": [
   0.508,
   0.155
  ],
  "img/mumbai-2026/album/anay-pratapwar-1.jpg": [
   0.485,
   0.261
  ],
  "img/mumbai-2026/album/aadya-mohanty-1.jpg": [
   0.532,
   0.29
  ],
  "img/mumbai-2026/album/aadya-mohanty-2.jpg": [
   0.525,
   0.35
  ],
  "img/mumbai-2026/album/aadya-mohanty-3.jpg": [
   0.234,
   0.204
  ],
  "img/mumbai-2026/album/aadya-mohanty-4.jpg": [
   0.541,
   0.453
  ],
  "img/mumbai-2026/album/aadya-mohanty-5.jpg": [
   0.42,
   0.39
  ],
  "img/mumbai-2026/album/ian-daniel-1.jpg": [
   0.438,
   0.341
  ],
  "img/mumbai-2026/album/ian-daniel-2.jpg": [
   0.536,
   0.254
  ],
  "img/mumbai-2026/album/ian-daniel-3.jpg": [
   0.564,
   0.415
  ],
  "img/mumbai-2026/album/ian-daniel-4.jpg": [
   0.59,
   0.264
  ],
  "img/mumbai-2026/album/kaustubh-bagchi-1.jpg": [
   0.451,
   0.29
  ]
 }
});
/* END LOCAL PHOTOS */
