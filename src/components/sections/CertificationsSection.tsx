import { useState } from 'react';
import { Award, Calendar, Building2, CheckCircle2 } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

interface Certificate {
  title: string;
  issuer: string;
  date: string;
  image?: string;
  credentialUrl?: string;
  description?: string;
  skills?: string[];
  credentialId?: string;
  validUntil?: string;
}

const certificates: Certificate[] = [
  {
    title: 'AWS Certified Solutions Architect',
    issuer: 'Amazon Web Services',
    date: 'January 2024',
    credentialUrl: '#',
    description: 'Demonstrated expertise in designing and deploying scalable, highly available, and fault-tolerant systems on AWS. This certification validates advanced technical skills in designing distributed applications and systems on the AWS platform.',
    skills: ['Cloud Architecture', 'AWS Services', 'Security', 'Cost Optimization', 'High Availability'],
    credentialId: 'AWS-SA-2024-12345',
    validUntil: 'January 2027',
  },
  {
    title: 'React Developer Certification',
    issuer: 'Meta',
    date: 'June 2023',
    credentialUrl: '#',
    description: 'Comprehensive certification covering advanced React concepts, hooks, state management, and modern web development practices. Demonstrates proficiency in building complex, performant React applications.',
    skills: ['React.js', 'Hooks', 'State Management', 'Component Architecture', 'Performance Optimization'],
    credentialId: 'META-REACT-2023-67890',
    validUntil: 'Lifetime',
  },
  {
    title: 'Full Stack Web Development',
    issuer: 'freeCodeCamp',
    date: 'March 2023',
    credentialUrl: '#',
    description: 'Comprehensive full-stack development certification covering front-end and back-end technologies, databases, APIs, and deployment. Completed 1,800+ hours of coursework and built multiple real-world projects.',
    skills: ['HTML/CSS', 'JavaScript', 'Node.js', 'MongoDB', 'React', 'REST APIs'],
    credentialId: 'FCC-FULLSTACK-2023-11223',
    validUntil: 'Lifetime',
  },
  {
    title: 'Professional Scrum Master',
    issuer: 'Scrum.org',
    date: 'September 2022',
    credentialUrl: '#',
    description: 'Demonstrated understanding of Scrum framework, practices, and application. This certification validates the ability to support teams and organizations in their Scrum adoption and improve effectiveness.',
    skills: ['Agile Methodology', 'Scrum Framework', 'Team Facilitation', 'Sprint Planning', 'Product Backlog'],
    credentialId: 'SCRUM-PSM-2022-44556',
    validUntil: 'Lifetime',
  },
];

export function CertificationsSection() {
  const [selectedCert, setSelectedCert] = useState<Certificate | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const handleCertClick = (cert: Certificate) => {
    setSelectedCert(cert);
    setIsDialogOpen(true);
  };

  return (
    <section id="certifications" className="py-16 md:py-24 bg-paper text-ink relative overflow-hidden">
      <div className="container-narrow">

        {/* Section Header */}
        <div className="text-left mb-12">
          <h2 className="section-title">Certifications</h2>
          <p className="text-mute text-sm md:text-base max-w-[62ch] mt-4 font-sans leading-relaxed">
            Continuous learning and professional development through industry-recognized certifications
          </p>
        </div>

        {/* Certifications Grid — flat panels, 2px ink top rule */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 max-w-6xl mx-auto">
          {certificates.map((cert, index) => (
            <div
              key={index}
              onClick={() => handleCertClick(cert)}
              className="flat-panel pt-6 group bg-white hover:border-ink transition-colors duration-200 cursor-pointer flex flex-col justify-between"
            >
              <div>
                {/* Certificate Icon/Image */}
                <div className="w-full aspect-video bg-paper border border-ink/10 rounded-2xl mb-4 flex items-center justify-center">
                  {cert.image ? (
                    <img
                      src={cert.image}
                      alt={cert.title}
                      className="w-full h-full object-cover rounded-2xl"
                    />
                  ) : (
                    <Award className="w-10 h-10 text-ink" />
                  )}
                </div>

                {/* Certificate Details */}
                <h3 className="font-display font-bold text-base text-ink group-hover:text-signal-ink transition-colors mb-2">
                  {cert.title}
                </h3>
                <p className="text-xs text-mute mb-1 font-medium">
                  {cert.issuer}
                </p>
                <p className="text-xs text-mute">
                  {cert.date}
                </p>
              </div>

              {/* Click hint */}
              <div className="text-sm text-signal-ink font-medium mt-4 opacity-0 group-hover:opacity-100 transition-opacity">
                Details
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Certificate Details Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-[95vw] sm:max-w-3xl max-h-[85vh] overflow-y-auto bg-white text-ink border border-ink/10 rounded-2xl mx-2 sm:mx-auto">
          {selectedCert && (
            <>
              <DialogHeader>
                <DialogTitle className="font-display text-xl md:text-2xl font-extrabold text-ink pr-8">
                  {selectedCert.title}
                </DialogTitle>
                <DialogDescription className="sr-only">
                  Certificate details for {selectedCert.title}
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-6 mt-4">
                {/* Certificate Image/Icon */}
                <div className="w-full aspect-video bg-paper border border-ink/10 rounded-2xl flex items-center justify-center">
                  {selectedCert.image ? (
                    <img
                      src={selectedCert.image}
                      alt={selectedCert.title}
                      className="w-full h-full object-cover rounded-2xl"
                    />
                  ) : (
                    <Award className="w-20 h-20 text-ink" />
                  )}
                </div>

                {/* Issuer and Date Info */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex items-center gap-3 p-4 bg-paper border border-ink/10 rounded-md">
                    <Building2 className="w-5 h-5 text-ink" />
                    <div>
                      <p className="text-xs text-mute font-medium">Issued by</p>
                      <p className="font-bold text-sm text-ink">{selectedCert.issuer}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 p-4 bg-paper border border-ink/10 rounded-md">
                    <Calendar className="w-5 h-5 text-ink" />
                    <div>
                      <p className="text-xs text-mute font-medium">Issue date</p>
                      <p className="font-bold text-sm text-ink">{selectedCert.date}</p>
                    </div>
                  </div>
                </div>

                {/* Description */}
                {selectedCert.description && (
                  <div>
                    <h3 className="font-bold text-sm text-mute mb-2 font-sans">About this certification</h3>
                    <p className="text-mute text-sm leading-relaxed font-sans">
                      {selectedCert.description}
                    </p>
                  </div>
                )}

                {/* Skills */}
                {selectedCert.skills && selectedCert.skills.length > 0 && (
                  <div>
                    <h3 className="font-bold text-sm text-mute mb-3 flex items-center gap-2 font-sans">
                      <CheckCircle2 className="w-4 h-4 text-measure" />
                      Skills covered
                    </h3>
                    <p className="text-sm text-ink">
                      {selectedCert.skills.join(', ')}
                    </p>
                  </div>
                )}

                {/* Credential Details */}
                <div className="border-t border-ink/10 pt-6 space-y-3">
                  {selectedCert.credentialId && (
                    <div className="flex justify-between items-center text-xs">
                      <span className="text-mute font-medium">Credential ID</span>
                      <span className="font-bold text-ink">{selectedCert.credentialId}</span>
                    </div>
                  )}
                  {selectedCert.validUntil && (
                    <div className="flex justify-between items-center text-xs">
                      <span className="text-mute font-medium">Valid until</span>
                      <span className="font-bold text-ink">{selectedCert.validUntil}</span>
                    </div>
                  )}
                </div>

                {/* View Credential Button */}
                {selectedCert.credentialUrl && (
                  <button
                    className="w-full py-3 px-4 rounded-md bg-ink hover:bg-signal-ink text-white text-sm font-medium flex items-center justify-center transition-colors"
                    onClick={() => window.open(selectedCert.credentialUrl, '_blank')}
                  >
                    View Credential
                  </button>
                )}
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </section>
  );
}
